// const mongoose=require("mongoose")
// const initData=require("./data.js")
// const Listing=require("../models/listing.js")
// main().catch(err => console.log(err));
// main().then(()=>{
//     console.log("connect")
// })

// async function main() {
//   await mongoose.connect('mongodb://127.0.0.1:27017/wanderluster');
// }
// const initDB=async()=>{
//    await Listing.deleteMany({})
//    initData.data=initData.data.map((obj)=>({...obj , owner:"68a85801da111f8606a10bd2"}))
//    await Listing.insertMany(initData.data)
//    console.log("data saved")
// }
// initDB()
const mongoose = require("mongoose");
const Listing = require("../models/listing.js");

main().catch(err => console.log(err));
main().then(() => console.log("Connected"));

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wanderluster');
}

const addOwnerToExisting = async () => {
    const userId = new mongoose.Types.ObjectId("68a85801da111f8606a10bd2");

    // Update all existing listings which don't have owner yet
    await Listing.updateMany(
        { owner: { $exists: false } },  // only those without owner
        { $set: { owner: userId } }
    );

    console.log("Owner added to all existing listings safely!");
}

addOwnerToExisting();
