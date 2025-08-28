const express = require("express");
const router = express.Router();
const User = require("../models/user.js"); // ✅ Capital U
const wrapAsync = require("../utill/wrap.js"); // ✅ For async error handling
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");

// ✅ GET Signup Page
router.get("/signup", (req, res) => {
    res.render("users/signup.ejs");
});

// ✅ POST Signup Logic
router.post("/signup", wrapAsync(async (req, res, next) => {
    try {
        const { username, email, password } = req.body;
        const newUser = new User({ email, username });
        const registeredUser = await User.register(newUser, password); // passport-local-mongoose method
        console.log(registeredUser);
        req.login(registeredUser,(err)=>{
          if(err){
            return next(err)
          }
          req.flash("success","Welcome to Wanderlust")
          res.redirect("/listing")
        })

    } catch (e) {
        req.flash("success", "YOU ARE ALREADY SIGNUP"); // e.g., Username already exists
        res.redirect("/signup");
    }
}));
router.get("/login",(req,res)=>{
     res.render("users/login.ejs");
})
// router.post("/login", passport.authenticate("local", {failureRedirect: "/login" ,failureFlash:true}), async(req,res)=>{
// try{ req.flash("success","you are login in wanderlust")
//  res.redirect("/listing")}
//  catch(e){
//     req.flash("success","Somthing is Wrong!")
//  }
// })
router.post("/login", saveRedirectUrl, passport.authenticate("local",{
  failureRedirect:"/login",
  failureFlash:true,
}), async (req, res, next) => {
  passport.authenticate("local", (err, user, info) => {
    if (err) {
      req.flash("success", "Something went wrong!");
      return res.redirect("/login");
    }
    if (!user) {
      req.flash("success", "Invalid username or password!"); // error भी success में
      return res.redirect("/login");
    }
    req.logIn(user, (err) => {
      if (err) {
        req.flash("success", "Something went wrong!");
        return res.redirect("/login");
      }
      req.flash("success", "You are logged in to Wanderlust!");
      let redirectUrl=res.locals.redirect || "/listing"
       res.redirect(redirectUrl);
    });
  })(req, res, next);
});
router.get("/logout",(req,res,next)=>{
    req.logOut((err)=>{
        if(err){
            next(err)
        }
        req.flash("success","You are Logged out!")
        res.redirect("/listing")
    })
})


module.exports = router;
