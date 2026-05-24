import Proposal from "../models/Proposal.js";
import Gig from "../models/Gig.js";
import Chat from "../models/Chat.js";
import { createAndEmitNotification, createAndEmitNotifications } from "../services/notificationService.js";

// CREATE PROPOSAL
export const createProposal = async (req, res) => {
  try {
    const { gig, coverLetter, bidAmount, deliveryTime } = req.body;

    // Prevent client from submitting proposal on their own gig
    const gigDoc = await Gig.findById(gig);
    if (!gigDoc) {
      return res.status(404).json({ success: false, message: "Gig not found" });
    }
    if (gigDoc.client.toString() === req.user.id) {
      return res.status(400).json({ success: false, message: "You cannot apply to your own gig" });
    }
    if (gigDoc.status !== "open") {
      return res.status(400).json({ success: false, message: "This gig is no longer accepting proposals" });
    }

    // Prevent duplicate proposals
    const existing = await Proposal.findOne({ gig, freelancer: req.user.id });
    if (existing) {
      return res.status(400).json({ success: false, message: "You have already applied to this gig" });
    }

    const proposal = await Proposal.create({
      gig,
      freelancer: req.user.id,
      coverLetter,
      bidAmount,
      deliveryTime,
    });

    await Gig.findByIdAndUpdate(gig, { $push: { proposals: proposal._id } });

    // Notify the client that a new proposal arrived
    await createAndEmitNotification({
      userId: gigDoc.client,
      type: "new_proposal",
      title: "New Proposal Received",
      message: `A freelancer has submitted a proposal on your gig: "${gigDoc.title}"`,
      data: { gigId: gig, proposalId: proposal._id },
    });

    res.status(201).json({
      success: true,
      message: "Proposal submitted successfully",
      proposal,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
};


// GET PROPOSALS FOR A GIG (client sees all proposals on their gig)
export const getGigProposals = async (req, res) => {
  try {
    const proposals = await Proposal.find({
      gig: req.params.gigId,
    }).populate("freelancer", "name email").sort({ createdAt: -1 });

    res.status(200).json({ success: true, proposals });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
};


// ACCEPT PROPOSAL (client only)
export const acceptProposal = async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id).populate("gig");

    if (!proposal) {
      return res.status(404).json({ success: false, message: "Proposal not found" });
    }

    const gig = await Gig.findById(proposal.gig);

    // Verify the requester is the gig owner
    if (gig.client.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: "Only the client who posted this gig can accept proposals" });
    }

    // Accept this proposal
    proposal.status = "accepted";
    await proposal.save();

    // Update gig
    gig.status = "in_progress";
    gig.selectedProposal = proposal._id;
    await gig.save();

    // Create chat between client & freelancer
    const existingChat = await Chat.findOne({
      members: { $all: [gig.client, proposal.freelancer] },
      gig: gig._id,
    });
    if (!existingChat) {
      await Chat.create({ members: [gig.client, proposal.freelancer], gig: gig._id });
    }

    // Reject all other pending proposals
    await Proposal.updateMany(
      { gig: proposal.gig, _id: { $ne: proposal._id }, status: "pending" },
      { status: "rejected" }
    );

    // Get all rejected freelancers to send notifications
    const rejectedProposals = await Proposal.find({
      gig: proposal.gig,
      _id: { $ne: proposal._id },
      status: "rejected",
    }).select("freelancer");

    // Create notifications for accepted freelancer and rejected freelancers
    const notificationsToCreate = [
      {
        userId: proposal.freelancer,
        type: "proposal_accepted",
        title: "Proposal Accepted! 🎉",
        message: `Your proposal on "${gig.title}" has been accepted. A chat has been created with the client.`,
        data: { gigId: gig._id, proposalId: proposal._id },
        priority: "high",
      },
      ...rejectedProposals.map(rp => ({
        userId: rp.freelancer,
        type: "proposal_rejected",
        title: "Proposal Not Selected",
        message: `Your proposal on "${gig.title}" was not selected this time.`,
        data: { gigId: gig._id },
        priority: "medium",
      }))
    ];

    await createAndEmitNotifications(notificationsToCreate);

    res.status(200).json({
      success: true,
      message: "Proposal accepted successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ success: false, message: error.message });
  }
};
