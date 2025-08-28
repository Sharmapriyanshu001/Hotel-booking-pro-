// // const mongoose = require("mongoose");
// // const review = require("./review");
// // const Schema = mongoose.Schema;

// // const listingSchema = new Schema({
// //     title: {
// //         type: String,
       
// //     },
// //     description: String,
// //     image: {
// //         type: String,
// //         default:"https://plus.unsplash.com/premium_photo-1754337885588-02a3ee7d1e51?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxmZWF0dXJlZC1waG90b3MtZmVlZHw1fHx8ZW58MHx8fHx8",
// //         set: (v) => v === "" 
// //             ? "https://plus.unsplash.com/premium_photo-1754337885588-02a3ee7d1e51?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxmZWF0dXJlZC1waG90b3MtZmVlZHw1fHx8ZW58MHx8fHx8"
// //             : v
// //     },
// //     price: Number,
// //     location: String,
// //     country: String,
// //     reviews:[
// //         {
// //             type:Schema.Types.ObjectId,
// //             ref:"Review"
// //         }
// //     ],
  

// // });
// // listingSchema.post("findOneAndDelete", async (Listing)=>{
    
// // })

// // const Listing = mongoose.model("Listing", listingSchema);
// // module.exports = Listing;
// const mongoose = require("mongoose");
// const Schema = mongoose.Schema;

// const listingSchema = new Schema({
//     title: { type: String, required: true },
//     description: String,
//     image: {
//         type: String,
//         default: "https://plus.unsplash.com/premium_photo-1754337885588-02a3ee7d1e51?w=500&auto=format&fit=crop&q=60",
//         set: v => v === "" ? "https://plus.unsplash.com/premium_photo-1754337885588-02a3ee7d1e51?w=500&auto=format&fit=crop&q=60" : v
//     },
//     price: Number,
//     location: String,
//     country: String,
//     reviews: [
//         {
//             type: Schema.Types.ObjectId,
//             ref: "Review"
//         }
//     ],
//     owner:{
//         type:Schema.Types.ObjectId,
//        ref: "User"

//     }
// });

// const Listing = mongoose.model("Listing", listingSchema);
// module.exports = Listing;
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const listingSchema = new Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    image: { 
        type: String, 
        default: "https://media.istockphoto.com/id/485954482/photo/rural-setting-with-mud-hut-in-village-of-tripura-india.webp?a=1&b=1&s=612x612&w=0&k=20&c=-OzO5pnMYxJjg3Jwd0lUjfu3NyPnE8vKykspSsbFsEY=" // default image
    }, // Cloudinary URL
    price: { type: Number, required: true },
    location: { type: String, required: true },
    country: { type: String, required: true },
    owner: { type: Schema.Types.ObjectId, ref: "User" },
    reviews: [{ type: Schema.Types.ObjectId, ref: "Review" }]
});

module.exports = mongoose.model("Listing", listingSchema);

