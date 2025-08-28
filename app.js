// ✅ Load environment variables
require('dotenv').config();

const express = require("express");
const app = express();
const path = require("path");
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");

const User = require("./models/user.js");
const Listing = require("./models/listing.js");
const Review = require("./models/review.js");
const { isLoggedIn } = require("./middleware.js");

// ✅ MongoDB connection
const dbUrl = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/wanderluster";

mongoose.connect(dbUrl)
    .then(() => console.log("✅ MongoDB Connected"))
    .catch(err => console.log("❌ MongoDB Connection Error:", err));

// ✅ View engine setup
app.engine('ejs', ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ✅ Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "/public")));

// ✅ Session store setup (MongoDB)
const secret = process.env.SECRET || "thisisfallbacksecret";

const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: { secret },
    touchAfter: 24 * 3600 // seconds
});

store.on("error", (err) => {
    console.log("❌ Mongo Session Store Error:", err);
});

app.use(session({
    store,
    secret,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    }
}));

app.use(flash());

// ✅ Passport setup
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// ✅ Flash & current user middleware
app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
});

// ================= ROUTES ================= //

// Home route
app.get("/", (req, res) => res.send("WRONG PATH IS ENTERED BY USER!"));

// Listing Index Route
app.get("/listing", async (req, res) => {
    const allListing = await Listing.find({});
    res.render("listings/index", { allListing });
});

// 🔹 New Listing Form
app.get("/listing/new", isLoggedIn, (req, res) => res.render("listings/new"));

// Show Listing (with ObjectId check)
app.get("/listing/:id", async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        req.flash("error", "Invalid Listing ID");
        return res.redirect("/listing");
    }

    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: { path: "author" }
        })
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listing");
    }

    res.render("listings/test", { listing });
});

// 🔹 Create Listing (with default image)
app.post("/listing", isLoggedIn, async (req, res) => {
    try {
        const newListing = new Listing(req.body.listing);

        if (!newListing.image) {
            newListing.image = "https://via.placeholder.com/500x300?text=No+Image";
        }

        newListing.owner = req.user._id;
        await newListing.save();
        req.flash("success", "New Listing Created!");
        res.redirect("/listing");
    } catch (e) {
        console.log(e);
        req.flash("error", "Something went wrong!");
        res.redirect("/listing/new");
    }
});

// 🔹 Edit Listing Form
app.get("/listing/:id/edit", isLoggedIn, async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        req.flash("error", "Invalid Listing ID");
        return res.redirect("/listing");
    }

    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listing");
    }

    res.render("edit", { listing });
});

// 🔹 Update Listing
app.put("/listing/:id", isLoggedIn, async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        req.flash("error", "Invalid Listing ID");
        return res.redirect("/listing");
    }

    const updateData = { ...req.body.listing };
    if (!updateData.image) {
        updateData.image = "https://via.placeholder.com/500x300?text=No+Image";
    }

    await Listing.findByIdAndUpdate(id, updateData);
    req.flash("success", "Listing Updated!");
    res.redirect(`/listing/${id}`);
});

// Delete Listing
app.delete("/listing/:id", isLoggedIn, async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        req.flash("error", "Invalid Listing ID");
        return res.redirect("/listing");
    }

    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listing");
});

// Add Review
app.post("/listing/:id/reviews", isLoggedIn, async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        req.flash("error", "Invalid Listing ID");
        return res.redirect("/listing");
    }

    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing not found!");
        return res.redirect("/listing");
    }

    const review = new Review(req.body.review);
    review.author = req.user._id;
    listing.reviews.push(review);
    await review.save();
    await listing.save();
    req.flash("success", "Review added!");
    res.redirect(`/listing/${id}`);
});

// Delete Review
app.delete("/listing/:id/reviews/:reviewId", isLoggedIn, async (req, res) => {
    const { id, reviewId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(reviewId)) {
        req.flash("error", "Invalid ID");
        return res.redirect("/listing");
    }

    await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
    await Review.findByIdAndDelete(reviewId);
    req.flash("success", "Review deleted!");
    res.redirect(`/listing/${id}`);
});

// ================= AUTH ================= //

// Signup Form
app.get("/signup", (req, res) => res.render("users/signup"));

// Signup Logic
app.post("/signup", async (req, res, next) => {
    try {
        const { username, email, password } = req.body;
        const user = new User({ username, email });
        const newUser = await User.register(user, password);
        req.login(newUser, err => {
            if (err) return next(err);
            req.flash("success", "Welcome to Wanderlust!");
            res.redirect("/listing");
        });
    } catch (e) {
        req.flash("error", e.message);
        res.redirect("/signup");
    }
});

// Login Form
app.get("/login", (req, res) => res.render("users/login"));

// Login Logic
app.post("/login", passport.authenticate("local", {
    failureRedirect: "/login",
    failureFlash: true
}), (req, res) => {
    req.flash("success", "Welcome Back!");
    res.redirect("/listing");
});

// Logout
app.get("/logout", (req, res, next) => {
    req.logout(err => {
        if (err) return next(err);
        req.flash("success", "Logged Out Successfully!");
        res.redirect("/listing");
    });
});

// ================= START SERVER ================= //
app.listen(8080, () => console.log("✅ Server running on http://localhost:8080"));
