import Gig from "../models/Gig.js";

// CREATE GIG
export const createGig = async (req, res) => {

  console.log("=========== CREATE GIG API HIT ===========");
  console.log("REQ BODY:");
  console.log(req.body);

  console.log("REQ USER:");
  console.log(req.user);

  try {

    // Check if user exists
    if (!req.user || !req.user.id) {

      return res.status(401).json({
        success: false,
        message: "User not authenticated",
      });

    }

    // Create gig
    const gig = await Gig.create({
      title: req.body.title,
      description: req.body.description,
      category: req.body.category,
      skills: req.body.skills,
      budget: req.body.budget,
      client: req.user.id,
    });

    console.log("GIG CREATED SUCCESSFULLY");
    console.log(gig);

    res.status(201).json({
      success: true,
      message: "Gig created successfully",
      gig,
    });

  } catch (error) {

    console.log("CREATE GIG ERROR:");
    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};
// GET ALL GIGS — supports ?status=open, ?client=<id>
export const getGigs = async (req, res) => {

  try {

    const query = {};
    if (req.query.status) query.status = req.query.status;
    if (req.query.client) query.client = req.query.client;

    const gigs = await Gig.find(query)
      .populate("client", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      gigs,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// GET SINGLE GIG
export const getGigById = async (req, res) => {

  try {

    const gig = await Gig.findById(req.params.id)

      .populate("client", "name email")

      .populate({
        path: "proposals",
        populate: {
          path: "freelancer",
          select: "name email",
        },
      });

    // CHECK IF GIG EXISTS
    if (!gig) {

      return res.status(404).json({
        success: false,
        message: "Gig not found",
      });

    }

    res.status(200).json({
      success: true,
      gig,
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// UPDATE GIG
export const updateGig = async (req, res) => {

  try {

    const gig = await Gig.findById(req.params.id);

    if (!gig) {
      return res.status(404).json({
        success: false,
        message: "Gig not found",
      });
    }

    if (gig.client.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    const updatedGig = await Gig.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: "Gig updated successfully",
      gig: updatedGig,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};

// DELETE GIG
export const deleteGig = async (req, res) => {

  try {

    const gig = await Gig.findById(req.params.id);

    if (!gig) {
      return res.status(404).json({
        success: false,
        message: "Gig not found",
      });
    }

    if (gig.client.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized",
      });
    }

    await gig.deleteOne();

    res.status(200).json({
      success: true,
      message: "Gig deleted successfully",
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};