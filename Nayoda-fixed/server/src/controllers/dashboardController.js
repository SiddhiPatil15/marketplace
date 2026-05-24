import Gig from "../models/Gig.js";
import Proposal from "../models/Proposal.js";


// CLIENT DASHBOARD
export const getClientDashboard = async (req, res) => {

  try {

    const userId = req.user.id;

    // My Posted Gigs
    const gigs = await Gig.find({
      client: userId,
    });

    // Total Proposals
    const totalProposals = await Proposal.countDocuments({
      gig: {
        $in: gigs.map((gig) => gig._id),
      },
    });

    // Accepted Projects
    const acceptedProjects = await Proposal.countDocuments({
      gig: {
        $in: gigs.map((gig) => gig._id),
      },
      status: "accepted",
    });

    res.status(200).json({
      success: true,
      dashboard: {
        totalGigs: gigs.length,
        totalProposals,
        acceptedProjects,
        gigs,
      },
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};


// FREELANCER DASHBOARD
export const getFreelancerDashboard = async (req, res) => {

  try {

    const userId = req.user.id;

    const proposals = await Proposal.find({
      freelancer: userId,
    }).populate("gig");

    const acceptedProjects = proposals.filter(
      (proposal) => proposal.status === "accepted"
    );

    res.status(200).json({
      success: true,
      dashboard: {
        totalProposals: proposals.length,
        acceptedProjects: acceptedProjects.length,
        proposals,
      },
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }

};