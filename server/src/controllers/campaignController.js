import Campaign from "../models/Campaign.js";

// GET /api/campaigns
export const getCampaigns = async (req, res) => {
  try {
    const {
      search,
      status,
      channel,
      audience,
    } = req.query;

    const filter = {
      business: req.business._id,
    };

    if (status && status !== "All") {
      filter.status = status;
    }

    if (channel && channel !== "All") {
      filter.channel = channel;
    }

    if (audience && audience !== "All") {
      filter.audience = audience;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { channel: { $regex: search, $options: "i" } },
        { audience: { $regex: search, $options: "i" } },
      ];
    }

    const campaigns = await Campaign.find(filter).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: campaigns.length,
      campaigns,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch campaigns.",
      error: error.message,
    });
  }
};

// GET /api/campaigns/:id
export const getCampaignById = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({
      _id: req.params.id,
      business: req.business._id,
    });

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found.",
      });
    }

    res.status(200).json({
      success: true,
      campaign,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch campaign.",
      error: error.message,
    });
  }
};

// POST /api/campaigns
export const createCampaign = async (req, res) => {
  try {
    const {
      name,
      channel,
      audience,
      startDate,
      endDate,
      budget,
      sent,
      reached,
      conversions,
      status,
      message,
    } = req.body;

    if (
      !name?.trim() ||
      !startDate ||
      !endDate ||
      !message?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Campaign name, dates and message are required.",
      });
    }

    if (new Date(endDate) < new Date(startDate)) {
      return res.status(400).json({
        success: false,
        message: "End date must be on or after start date.",
      });
    }

    const campaign = await Campaign.create({
      business: req.business._id,
      name: name.trim(),
      channel,
      audience,
      startDate,
      endDate,
      budget,
      sent,
      reached,
      conversions,
      status,
      message: message.trim(),
      createdBy: req.user?._id || null,
    });

    res.status(201).json({
      success: true,
      message: "Campaign created successfully.",
      campaign,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Unable to create campaign.",
      error: error.message,
    });
  }
};

// PUT /api/campaigns/:id
export const updateCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({
      _id: req.params.id,
      business: req.business._id,
    });

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found.",
      });
    }

    const allowedFields = [
      "name",
      "channel",
      "audience",
      "startDate",
      "endDate",
      "budget",
      "sent",
      "reached",
      "conversions",
      "status",
      "message",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        campaign[field] = req.body[field];
      }
    });

    await campaign.save();

    res.status(200).json({
      success: true,
      message: "Campaign updated successfully.",
      campaign,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Unable to update campaign.",
      error: error.message,
    });
  }
};

// PATCH /api/campaigns/:id/status
export const updateCampaignStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Scheduled",
      "Active",
      "Paused",
      "Completed",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid campaign status.",
      });
    }

    const campaign = await Campaign.findOne({
      _id: req.params.id,
      business: req.business._id,
    });

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found.",
      });
    }

    campaign.status = status;
    await campaign.save();

    res.status(200).json({
      success: true,
      message: "Campaign status updated successfully.",
      campaign,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Unable to update campaign status.",
      error: error.message,
    });
  }
};

// DELETE /api/campaigns/:id
export const deleteCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findOne({
      _id: req.params.id,
      business: req.business._id,
    });

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: "Campaign not found.",
      });
    }

    await campaign.deleteOne();

    res.status(200).json({
      success: true,
      message: "Campaign deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete campaign.",
      error: error.message,
    });
  }
};