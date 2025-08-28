const app = require('./app'); // if app.js is in the same folder as middleware.js

// module.exports.isLoggedIn=(req,res,next)=>{
//       if (!req.isAuthenticated()) {
//     req.flash("success", "You must be logged in to create listing!");
//     return res.redirect("/login"); // ✅ return added
//   }
//   next();
// }
function isLoggedIn(req, res, next) {
  // console.log(req)
  if (req.isAuthenticated()) {
    return next();
  }
  req.session.redirectUrl=req.originalUrl
  req.flash("success", "You must be logged in to create a listing!");
  res.redirect("/login");
}


module.exports = { isLoggedIn };
module.exports.saveRedirectUrl=(req,res,next)=>{
  if(req.session.redirectUrl){
    res.locals.redirectUrl=  req.session.redirectUrl
  }
  next()
}
module.exports.isOwner= async (req,res,next)=>{
  let{id}=req.params
  let listing=await listing.findById(id)
  if(!listing.owner.equals(res.locals.currUser._id)){
    req.flash("success","You don't permmission")
    return res.redirect(`/listing/${id}`)
  }
}
