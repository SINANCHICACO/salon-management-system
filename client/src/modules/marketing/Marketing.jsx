import { useEffect, useMemo, useState } from "react";
import {
  getOffers,
  createOffer,
  updateOffer,
  updateOfferStatus,
  deleteOffer,
} from "../../services/offerService";
import {
  getCampaigns,
  createCampaign,
  updateCampaign,
  updateCampaignStatus,
  deleteCampaign,
} from "../../services/campaignService";
import {
  Plus,
  Search,
  Megaphone,
  TicketPercent,
  TrendingUp,
  Pencil,
  Trash2,
  X,
  Copy,
  Check,
  Tag,
  Gift,
  BarChart3,
} from "lucide-react";
import "./Marketing.css";

const today = new Date().toLocaleDateString("en-CA");

const addDays = (date, days) => {
  const result = new Date(`${date}T00:00:00`);
  result.setDate(result.getDate() + days);
  return result.toLocaleDateString("en-CA");
};

const EMPTY_OFFER = {
  name: "",
  code: "",
  type: "Percentage",
  discount: "",
  minPurchase: "0",
  maxDiscount: "",
  startDate: today,
  endDate: addDays(today, 30),
  usageLimit: "",
  customerType: "All Customers",
  description: "",
  status: "Active",
};

const EMPTY_CAMPAIGN = {
  name: "",
  channel: "WhatsApp",
  audience: "All Customers",
  startDate: today,
  endDate: addDays(today, 7),
  budget: "0",
  sent: "0",
  message: "",
  status: "Scheduled",
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const formatDate = (date) =>
  date
    ? new Date(`${String(date).slice(0, 10)}T00:00:00`).toLocaleDateString(
        "en-IN",
        {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }
      )
    : "—";

const normalizeCode = (code) =>
  code.trim().toUpperCase().replace(/\s+/g, "");

function getOfferStatus(offer) {
  if (offer.status === "Inactive") return "Inactive";
  if (offer.status === "Cancelled") return "Cancelled";

  if (offer.usageLimit > 0 && offer.usageCount >= offer.usageLimit) {
    return "Limit Reached";
  }

  if (offer.startDate > today) return "Scheduled";
  if (offer.endDate < today) return "Expired";

  return "Active";
}

function getCampaignStatus(campaign) {
  if (campaign.status === "Cancelled") return "Cancelled";
  if (campaign.startDate > today) return "Scheduled";
  if (campaign.endDate < today) return "Completed";
  if (campaign.status === "Paused") return "Paused";

  return campaign.status || "Scheduled";
}

function exportCSV(rows, type) {
  const headers =
    type === "offers"
      ? [
          "Offer Name",
          "Promo Code",
          "Discount Type",
          "Discount",
          "Minimum Purchase",
          "Maximum Discount",
          "Start Date",
          "End Date",
          "Usage Limit",
          "Usage Count",
          "Customer Type",
          "Status",
        ]
      : [
          "Campaign Name",
          "Channel",
          "Audience",
          "Start Date",
          "End Date",
          "Budget",
          "Sent",
          "Reached",
          "Conversions",
          "Status",
        ];

  const values = rows.map((item) =>
    type === "offers"
      ? [
          item.name,
          item.code,
          item.type,
          item.discount,
          item.minPurchase,
          item.maxDiscount,
          item.startDate,
          item.endDate,
          item.usageLimit,
          item.usageCount,
          item.customerType,
          item.displayStatus,
        ]
      : [
          item.name,
          item.channel,
          item.audience,
          item.startDate,
          item.endDate,
          item.budget,
          item.sent,
          item.reached,
          item.conversions,
          item.displayStatus,
        ]
  );

  const escapeCSV = (value) =>
    `"${String(value ?? "").replace(/"/g, '""')}"`;

  const csv = [headers, ...values]
    .map((row) => row.map(escapeCSV).join(","))
    .join("\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `salon-${type}-${today}.csv`;
  link.click();

  URL.revokeObjectURL(url);
}

export default function Marketing() {
  const [activeTab, setActiveTab] = useState("offers");

  const [offers, setOffers] = useState([]);
  const [campaigns, setCampaigns] = useState([]);

  const [offersLoading, setOffersLoading] = useState(true);
  const [campaignsLoading, setCampaignsLoading] = useState(false);

  const [offersError, setOffersError] = useState("");
  const [campaignsError, setCampaignsError] = useState("");

  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [modalType, setModalType] = useState("");
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState({});
  const [formError, setFormError] = useState("");
  const [copiedCode, setCopiedCode] = useState("");

  // Normalize API date values for date inputs and comparisons.
  const normalizeRecord = (item) => ({
    ...item,
    id: item._id || item.id,
    startDate: String(item.startDate || "").slice(0, 10),
    endDate: String(item.endDate || "").slice(0, 10),
  });

  // Load offers
  const loadOffers = async () => {
    try {
      setOffersError("");

      const response = await getOffers();

      const records = Array.isArray(response)
        ? response
        : response?.offers || response?.data || response?.results || [];

      setOffers(
        records.map((offer) => ({
          ...normalizeRecord(offer),
          discount: Number(offer.discount || 0),
          minPurchase: Number(offer.minPurchase || 0),
          maxDiscount: Number(offer.maxDiscount || 0),
          usageLimit: Number(offer.usageLimit || 0),
          usageCount: Number(offer.usageCount || 0),
        }))
      );
    } catch (error) {
      setOffersError(
        error.response?.data?.message || "Unable to load offers."
      );
    } finally {
      setOffersLoading(false);
    }
  };

  // Load campaigns
  const loadCampaigns = async () => {
    try {
      setCampaignsError("");

      const response = await getCampaigns();

      const records = Array.isArray(response)
        ? response
        : response?.campaigns || response?.data || response?.results || [];

      setCampaigns(
        records.map((campaign) => ({
          ...normalizeRecord(campaign),
          budget: Number(campaign.budget || 0),
          sent: Number(campaign.sent || 0),
          reached: Number(campaign.reached || 0),
          conversions: Number(campaign.conversions || 0),
        }))
      );
    } catch (error) {
      setCampaignsError(
        error.response?.data?.message || "Unable to load campaigns."
      );
    } finally {
      setCampaignsLoading(false);
    }
  };

  useEffect(() => {
    loadOffers();
    loadCampaigns();
  }, []);

  const currentOffers = useMemo(
    () =>
      offers.map((offer) => ({
        ...offer,
        displayStatus: getOfferStatus(offer),
      })),
    [offers]
  );

  const currentCampaigns = useMemo(
    () =>
      campaigns.map((campaign) => ({
        ...campaign,
        displayStatus: getCampaignStatus(campaign),
      })),
    [campaigns]
  );

  const filteredOffers = currentOffers.filter((offer) => {
    const matchesSearch = [
      offer.name,
      offer.code,
      offer.customerType,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    return (
      matchesSearch &&
      (statusFilter === "All" || offer.displayStatus === statusFilter)
    );
  });

  const filteredCampaigns = currentCampaigns.filter((campaign) => {
    const matchesSearch = [
      campaign.name,
      campaign.channel,
      campaign.audience,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    return (
      matchesSearch &&
      (statusFilter === "All" || campaign.displayStatus === statusFilter)
    );
  });

  const activeOfferCount = currentOffers.filter(
    (offer) => offer.displayStatus === "Active"
  ).length;

  const totalRedemptions = offers.reduce(
    (sum, offer) => sum + Number(offer.usageCount || 0),
    0
  );

  const totalConversions = campaigns.reduce(
    (sum, campaign) => sum + Number(campaign.conversions || 0),
    0
  );

  const campaignReach = campaigns.reduce(
    (sum, campaign) => sum + Number(campaign.reached || 0),
    0
  );

  const conversionRate = campaignReach
    ? ((totalConversions / campaignReach) * 100).toFixed(1)
    : "0.0";

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const openModal = (type, item = null) => {
    setEditingItem(item);
    setFormError("");
    setModalType(type);

    if (type === "offer") {
      setForm(
        item
          ? {
              ...item,
              discount: String(item.discount),
              minPurchase: String(item.minPurchase),
              maxDiscount: String(item.maxDiscount),
              usageLimit: String(item.usageLimit),
            }
          : { ...EMPTY_OFFER }
      );
    } else {
      setForm(
        item
          ? {
              ...item,
              budget: String(item.budget),
              sent: String(item.sent),
            }
          : { ...EMPTY_CAMPAIGN }
      );
    }
  };

  const closeModal = () => {
    setModalType("");
    setEditingItem(null);
    setForm({});
    setFormError("");
  };

  // Save offer or campaign
  const handleSave = async (event) => {
    event.preventDefault();

    if (modalType === "offer") {
      const discount = Number(form.discount);
      const minPurchase = Number(form.minPurchase);
      const maxDiscount = Number(form.maxDiscount || 0);
      const usageLimit = Number(form.usageLimit || 0);
      const code = normalizeCode(form.code);

      if (!form.name.trim() || !code) {
        setFormError("Enter an offer name and promo code.");
        return;
      }

      if (!/^[A-Z0-9_-]{3,20}$/.test(code)) {
        setFormError(
          "Promo code must be 3–20 characters using letters, numbers, hyphens or underscores."
        );
        return;
      }

      if (!Number.isFinite(discount) || discount <= 0) {
        setFormError("Enter a valid discount greater than zero.");
        return;
      }

      if (form.type === "Percentage" && discount > 100) {
        setFormError("Percentage discount cannot exceed 100%.");
        return;
      }

      if (
        !Number.isFinite(minPurchase) ||
        minPurchase < 0 ||
        !Number.isFinite(maxDiscount) ||
        maxDiscount < 0 ||
        !Number.isInteger(usageLimit) ||
        usageLimit < 0
      ) {
        setFormError(
          "Check the minimum purchase, maximum discount and usage limit."
        );
        return;
      }

      if (
        !form.startDate ||
        !form.endDate ||
        form.endDate < form.startDate
      ) {
        setFormError("The end date must be on or after the start date.");
        return;
      }

      const item = {
        name: form.name.trim(),
        code,
        type: form.type,
        discount,
        minPurchase,
        maxDiscount: form.type === "Percentage" ? maxDiscount : 0,
        startDate: form.startDate,
        endDate: form.endDate,
        usageLimit,
        customerType: form.customerType,
        description: (form.description || "").trim(),
        status: form.status,
      };

      try {
        setSaving(true);
        setFormError("");

        if (editingItem) {
          await updateOffer(editingItem.id, item);
        } else {
          await createOffer(item);
        }

        await loadOffers();
        closeModal();
      } catch (error) {
        setFormError(
          error.response?.data?.message || "Unable to save offer."
        );
      } finally {
        setSaving(false);
      }

      return;
    }

    if (modalType === "campaign") {
      const budget = Number(form.budget);
      const sent = Number(form.sent);

      if (!form.name.trim()) {
        setFormError("Enter a campaign name.");
        return;
      }

      if (!form.message.trim()) {
        setFormError("Enter the campaign message.");
        return;
      }

      if (
        !form.startDate ||
        !form.endDate ||
        form.endDate < form.startDate
      ) {
        setFormError("The end date must be on or after the start date.");
        return;
      }

      if (
        !Number.isFinite(budget) ||
        budget < 0 ||
        !Number.isInteger(sent) ||
        sent < 0
      ) {
        setFormError("Enter valid budget and sent values.");
        return;
      }

      const item = {
        name: form.name.trim(),
        channel: form.channel,
        audience: form.audience,
        startDate: form.startDate,
        endDate: form.endDate,
        budget,
        sent,
        message: form.message.trim(),
        status: form.status,
      };

      try {
        setSaving(true);
        setFormError("");

        if (editingItem) {
          await updateCampaign(editingItem.id, item);
        } else {
          await createCampaign(item);
        }

        await loadCampaigns();
        closeModal();
      } catch (error) {
        setFormError(
          error.response?.data?.message || "Unable to save campaign."
        );
      } finally {
        setSaving(false);
      }
    }
  };

  // Change offer status
  const changeOfferStatus = async (id, status) => {
    try {
      setOffersError("");
      await updateOfferStatus(id, status);
      await loadOffers();
    } catch (error) {
      setOffersError(
        error.response?.data?.message || "Unable to update offer status."
      );
    }
  };

  // Change campaign status
  const changeCampaignStatus = async (id, status) => {
    try {
      setCampaignsError("");
      await updateCampaignStatus(id, status);
      await loadCampaigns();
    } catch (error) {
      setCampaignsError(
        error.response?.data?.message ||
          "Unable to update campaign status."
      );
    }
  };

  // Delete offer or campaign
  const deleteItem = async (type, id) => {
    const confirmed = window.confirm(
      `Delete this ${type === "offer" ? "offer" : "campaign"}?`
    );

    if (!confirmed) return;

    try {
      if (type === "offer") {
        await deleteOffer(id);
        await loadOffers();
      } else {
        await deleteCampaign(id);
        await loadCampaigns();
      }
    } catch (error) {
      if (type === "offer") {
        setOffersError(
          error.response?.data?.message || "Unable to delete offer."
        );
      } else {
        setCampaignsError(
          error.response?.data?.message || "Unable to delete campaign."
        );
      }
    }
  };

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(""), 1600);
    } catch {
      setFormError("Unable to copy the code. Please copy it manually.");
    }
  };

  const modalTitle =
    modalType === "offer"
      ? editingItem
        ? "Edit Offer"
        : "Create New Offer"
      : editingItem
        ? "Edit Campaign"
        : "Create New Campaign";

  return (
  <div className="marketing-page">
    <div className="page-breadcrumb">
      <span>Customer Growth</span>
      <span className="breadcrumb-separator">/</span>
      <strong>Marketing & Offers</strong>
    </div>

    <div className="marketing-header">
        <div>
          <h1>Marketing & Offers</h1>
          <p>
            Create promotions, engage customers and track campaign results.
          </p>
        </div>

        <button
          type="button"
          className="marketing-primary-btn"
          onClick={() =>
            openModal(activeTab === "offers" ? "offer" : "campaign")
          }
        >
          <Plus size={17} />
          {activeTab === "offers" ? "Create Offer" : "Create Campaign"}
        </button>
      </div>

      <div className="marketing-stats-grid">
        <div className="marketing-stat-card">
          <div className="marketing-stat-icon maroon">
            <TicketPercent size={19} />
          </div>
          <div>
            <span>Active Offers</span>
            <strong>{activeOfferCount}</strong>
          </div>
        </div>

        <div className="marketing-stat-card">
          <div className="marketing-stat-icon green">
            <Gift size={19} />
          </div>
          <div>
            <span>Total Redemptions</span>
            <strong>{totalRedemptions}</strong>
          </div>
        </div>

        <div className="marketing-stat-card">
          <div className="marketing-stat-icon purple">
            <Megaphone size={19} />
          </div>
          <div>
            <span>Campaign Reach</span>
            <strong>{campaignReach.toLocaleString("en-IN")}</strong>
          </div>
        </div>

        <div className="marketing-stat-card">
          <div className="marketing-stat-icon orange">
            <TrendingUp size={19} />
          </div>
          <div>
            <span>Campaign Conversion</span>
            <strong>{conversionRate}%</strong>
          </div>
        </div>
      </div>

      <div className="marketing-content-card">
        <div className="marketing-tabs">
          <button
            type="button"
            className={activeTab === "offers" ? "active" : ""}
            onClick={() => {
              setActiveTab("offers");
              setSearch("");
              setStatusFilter("All");
            }}
          >
            <TicketPercent size={16} />
            Offers & Promo Codes
          </button>

          <button
            type="button"
            className={activeTab === "campaigns" ? "active" : ""}
            onClick={() => {
              setActiveTab("campaigns");
              setSearch("");
              setStatusFilter("All");
            }}
          >
            <Megaphone size={16} />
            Campaigns
          </button>
        </div>

        <div className="marketing-toolbar">
          <div className="marketing-search">
            <Search size={16} />
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={
                activeTab === "offers"
                  ? "Search offer or promo code..."
                  : "Search campaign or channel..."
              }
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by status"
          >
            <option value="All">All Statuses</option>

            {activeTab === "offers" ? (
              <>
                <option value="Active">Active</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Expired">Expired</option>
                <option value="Inactive">Inactive</option>
                <option value="Limit Reached">Limit Reached</option>
                <option value="Cancelled">Cancelled</option>
              </>
            ) : (
              <>
                <option value="Active">Active</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Paused">Paused</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </>
            )}
          </select>

          <button
            type="button"
            className="marketing-export-btn"
            onClick={() =>
              exportCSV(
                activeTab === "offers" ? filteredOffers : filteredCampaigns,
                activeTab
              )
            }
          >
            <BarChart3 size={15} />
            Export CSV
          </button>
        </div>

        {activeTab === "offers" ? (
          <>
            {offersError && (
              <div className="marketing-form-error">{offersError}</div>
            )}

            {offersLoading ? (
              <div className="marketing-empty">Loading offers...</div>
            ) : (
              <div className="marketing-table-wrap">
                <table className="marketing-table">
                  <thead>
                    <tr>
                      <th>Offer</th>
                      <th>Promo Code</th>
                      <th>Discount</th>
                      <th>Minimum Bill</th>
                      <th>Validity</th>
                      <th>Usage</th>
                      <th>Audience</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredOffers.length ? (
                      filteredOffers.map((offer) => (
                        <tr key={offer.id}>
                          <td>
                            <div className="marketing-name-cell">
                              <strong>{offer.name}</strong>
                              <span>{offer.description}</span>
                            </div>
                          </td>

                          <td>
                            <button
                              type="button"
                              className="marketing-code"
                              onClick={() => copyCode(offer.code)}
                              title="Copy promo code"
                            >
                              <Tag size={13} />
                              {offer.code}
                              {copiedCode === offer.code ? (
                                <Check size={13} />
                              ) : (
                                <Copy size={12} />
                              )}
                            </button>
                          </td>

                          <td className="marketing-discount">
                            {offer.type === "Percentage"
                              ? `${offer.discount}%`
                              : formatCurrency(offer.discount)}

                            {offer.type === "Percentage" &&
                              offer.maxDiscount > 0 && (
                                <small>
                                  Max {formatCurrency(offer.maxDiscount)}
                                </small>
                              )}
                          </td>

                          <td>{formatCurrency(offer.minPurchase)}</td>

                          <td>
                            <div className="marketing-validity">
                              <span>{formatDate(offer.startDate)}</span>
                              <span>to {formatDate(offer.endDate)}</span>
                            </div>
                          </td>

                          <td>
                            <div className="marketing-usage">
                              <strong>
                                {offer.usageCount} /{" "}
                                {offer.usageLimit || "Unlimited"}
                              </strong>

                              {offer.usageLimit > 0 && (
                                <div className="marketing-progress">
                                  <span
                                    style={{
                                      width: `${Math.min(
                                        100,
                                        (offer.usageCount / offer.usageLimit) *
                                          100
                                      )}%`,
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                          </td>

                          <td>{offer.customerType}</td>

                          <td>
                            <span
                              className={`marketing-status ${offer.displayStatus
                                .toLowerCase()
                                .replace(/\s+/g, "-")}`}
                            >
                              {offer.displayStatus}
                            </span>
                          </td>

                          <td>
                            <div className="marketing-row-actions">
                              <button
                                type="button"
                                title="Edit offer"
                                onClick={() => openModal("offer", offer)}
                              >
                                <Pencil size={15} />
                              </button>

                              {offer.status !== "Inactive" ? (
                                <button
                                  type="button"
                                  title="Deactivate offer"
                                  onClick={() =>
                                    changeOfferStatus(offer.id, "Inactive")
                                  }
                                >
                                  <X size={15} />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  title="Activate offer"
                                  onClick={() =>
                                    changeOfferStatus(offer.id, "Active")
                                  }
                                >
                                  <Check size={15} />
                                </button>
                              )}

                              <button
                                type="button"
                                className="delete"
                                title="Delete offer"
                                onClick={() => deleteItem("offer", offer.id)}
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="9">
                          <div className="marketing-empty">
                            No offers found. Create an offer to get started.
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : (
          <>
            {campaignsError && (
              <div className="marketing-form-error">{campaignsError}</div>
            )}

            {campaignsLoading ? (
              <div className="marketing-empty">Loading campaigns...</div>
            ) : (
              <div className="marketing-table-wrap">
                <table className="marketing-table">
                  <thead>
                    <tr>
                      <th>Campaign</th>
                      <th>Channel</th>
                      <th>Audience</th>
                      <th>Schedule</th>
                      <th>Budget</th>
                      <th>Sent</th>
                      <th>Reached</th>
                      <th>Conversions</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredCampaigns.length ? (
                      filteredCampaigns.map((campaign) => (
                        <tr key={campaign.id}>
                          <td>
                            <div className="marketing-name-cell">
                              <strong>{campaign.name}</strong>
                              <span>{campaign.message}</span>
                            </div>
                          </td>

                          <td>
                            <span className="marketing-channel">
                              {campaign.channel}
                            </span>
                          </td>

                          <td>{campaign.audience}</td>

                          <td>
                            <div className="marketing-validity">
                              <span>{formatDate(campaign.startDate)}</span>
                              <span>to {formatDate(campaign.endDate)}</span>
                            </div>
                          </td>

                          <td>{formatCurrency(campaign.budget)}</td>
                          <td>{campaign.sent}</td>
                          <td>{campaign.reached}</td>

                          <td className="marketing-conversions">
                            {campaign.conversions}
                          </td>

                          <td>
                            <span
                              className={`marketing-status ${campaign.displayStatus.toLowerCase()}`}
                            >
                              {campaign.displayStatus}
                            </span>
                          </td>

                          <td>
                            <div className="marketing-row-actions">
                              <button
                                type="button"
                                title="Edit campaign"
                                onClick={() =>
                                  openModal("campaign", campaign)
                                }
                              >
                                <Pencil size={15} />
                              </button>

                              {campaign.status === "Paused" ? (
                                <button
                                  type="button"
                                  title="Resume campaign"
                                  onClick={() =>
                                    changeCampaignStatus(
                                      campaign.id,
                                      "Active"
                                    )
                                  }
                                >
                                  <Check size={15} />
                                </button>
                              ) : campaign.status === "Active" ? (
                                <button
                                  type="button"
                                  title="Pause campaign"
                                  onClick={() =>
                                    changeCampaignStatus(
                                      campaign.id,
                                      "Paused"
                                    )
                                  }
                                >
                                  <X size={15} />
                                </button>
                              ) : null}

                              <button
                                type="button"
                                className="delete"
                                title="Delete campaign"
                                onClick={() =>
                                  deleteItem("campaign", campaign.id)
                                }
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="10">
                          <div className="marketing-empty">
                            No campaigns found. Create a campaign to get
                            started.
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        <div className="marketing-table-footer">
          {activeTab === "offers"
            ? `Showing ${filteredOffers.length} of ${offers.length} offers`
            : `Showing ${filteredCampaigns.length} of ${campaigns.length} campaigns`}
        </div>
      </div>

      {modalType && (
        <div
          className="marketing-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div
            className="marketing-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="marketing-modal-title"
          >
            <div className="marketing-modal-header">
              <div>
                <span className="marketing-eyebrow">
                  MARKETING MANAGEMENT
                </span>
                <h2 id="marketing-modal-title">{modalTitle}</h2>
                <p>Complete the details below.</p>
              </div>

              <button
                type="button"
                className="marketing-modal-close"
                onClick={closeModal}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSave}>
              {modalType === "offer" ? (
                <div className="marketing-form-grid">
                  <label className="marketing-field full">
                    <span>Offer Name *</span>
                    <input
                      value={form.name || ""}
                      onChange={(event) =>
                        updateForm("name", event.target.value)
                      }
                      placeholder="e.g. Summer Special"
                    />
                  </label>

                  <label className="marketing-field">
                    <span>Promo Code *</span>
                    <input
                      value={form.code || ""}
                      onChange={(event) =>
                        updateForm("code", event.target.value.toUpperCase())
                      }
                      maxLength={20}
                      placeholder="e.g. SUMMER20"
                    />
                  </label>

                  <label className="marketing-field">
                    <span>Discount Type</span>
                    <select
                      value={form.type || "Percentage"}
                      onChange={(event) =>
                        updateForm("type", event.target.value)
                      }
                    >
                      <option>Percentage</option>
                      <option>Fixed Amount</option>
                    </select>
                  </label>

                  <label className="marketing-field">
                    <span>
                      {form.type === "Percentage"
                        ? "Discount (%) *"
                        : "Discount Amount (₹) *"}
                    </span>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={form.discount || ""}
                      onChange={(event) =>
                        updateForm("discount", event.target.value)
                      }
                    />
                  </label>

                  <label className="marketing-field">
                    <span>Minimum Bill (₹)</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.minPurchase || ""}
                      onChange={(event) =>
                        updateForm("minPurchase", event.target.value)
                      }
                    />
                  </label>

                  {form.type === "Percentage" && (
                    <label className="marketing-field">
                      <span>Maximum Discount (₹)</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={form.maxDiscount || ""}
                        onChange={(event) =>
                          updateForm("maxDiscount", event.target.value)
                        }
                      />
                    </label>
                  )}

                  <label className="marketing-field">
                    <span>Start Date *</span>
                    <input
                      type="date"
                      value={form.startDate || ""}
                      onChange={(event) =>
                        updateForm("startDate", event.target.value)
                      }
                    />
                  </label>

                  <label className="marketing-field">
                    <span>End Date *</span>
                    <input
                      type="date"
                      value={form.endDate || ""}
                      onChange={(event) =>
                        updateForm("endDate", event.target.value)
                      }
                    />
                  </label>

                  <label className="marketing-field">
                    <span>Usage Limit</span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.usageLimit || ""}
                      onChange={(event) =>
                        updateForm("usageLimit", event.target.value)
                      }
                      placeholder="0 = unlimited"
                    />
                  </label>

                  <label className="marketing-field">
                    <span>Customer Audience</span>
                    <select
                      value={form.customerType || "All Customers"}
                      onChange={(event) =>
                        updateForm("customerType", event.target.value)
                      }
                    >
                      <option>All Customers</option>
                      <option>New Customers</option>
                      <option>Returning Customers</option>
                      <option>VIP Customers</option>
                    </select>
                  </label>

                  <label className="marketing-field">
                    <span>Offer Status</span>
                    <select
                      value={form.status || "Active"}
                      onChange={(event) =>
                        updateForm("status", event.target.value)
                      }
                    >
                      <option>Active</option>
                      <option>Inactive</option>
                    </select>
                  </label>

                  <label className="marketing-field full">
                    <span>Description</span>
                    <textarea
                      rows="3"
                      value={form.description || ""}
                      onChange={(event) =>
                        updateForm("description", event.target.value)
                      }
                      placeholder="Describe the offer"
                    />
                  </label>
                </div>
              ) : (
                <div className="marketing-form-grid">
                  <label className="marketing-field full">
                    <span>Campaign Name *</span>
                    <input
                      value={form.name || ""}
                      onChange={(event) =>
                        updateForm("name", event.target.value)
                      }
                      placeholder="e.g. Festive Beauty Campaign"
                    />
                  </label>

                  <label className="marketing-field">
                    <span>Marketing Channel</span>
                    <select
                      value={form.channel || "WhatsApp"}
                      onChange={(event) =>
                        updateForm("channel", event.target.value)
                      }
                    >
                      <option>WhatsApp</option>
                      <option>SMS</option>
                      <option>Email</option>
                      <option>In-store</option>
                      <option>Social Media</option>
                    </select>
                  </label>

                  <label className="marketing-field">
                    <span>Target Audience</span>
                    <select
                      value={form.audience || "All Customers"}
                      onChange={(event) =>
                        updateForm("audience", event.target.value)
                      }
                    >
                      <option>All Customers</option>
                      <option>New Customers</option>
                      <option>Returning Customers</option>
                      <option>VIP Customers</option>
                      <option>Inactive Customers</option>
                    </select>
                  </label>

                  <label className="marketing-field">
                    <span>Start Date *</span>
                    <input
                      type="date"
                      value={form.startDate || ""}
                      onChange={(event) =>
                        updateForm("startDate", event.target.value)
                      }
                    />
                  </label>

                  <label className="marketing-field">
                    <span>End Date *</span>
                    <input
                      type="date"
                      value={form.endDate || ""}
                      onChange={(event) =>
                        updateForm("endDate", event.target.value)
                      }
                    />
                  </label>

                  <label className="marketing-field">
                    <span>Campaign Budget (₹)</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.budget || ""}
                      onChange={(event) =>
                        updateForm("budget", event.target.value)
                      }
                    />
                  </label>

                  <label className="marketing-field">
                    <span>Sent Count</span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={form.sent || ""}
                      onChange={(event) =>
                        updateForm("sent", event.target.value)
                      }
                    />
                  </label>

                  <label className="marketing-field">
                    <span>Campaign Status</span>
                    <select
                      value={form.status || "Scheduled"}
                      onChange={(event) =>
                        updateForm("status", event.target.value)
                      }
                    >
                      <option>Scheduled</option>
                      <option>Active</option>
                      <option>Paused</option>
                      <option>Completed</option>
                      <option>Cancelled</option>
                    </select>
                  </label>

                  <label className="marketing-field full">
                    <span>Campaign Message *</span>
                    <textarea
                      rows="4"
                      value={form.message || ""}
                      onChange={(event) =>
                        updateForm("message", event.target.value)
                      }
                      placeholder="Write the message for your campaign"
                    />
                  </label>
                </div>
              )}

              {formError && (
                <div className="marketing-form-error">{formError}</div>
              )}

              <div className="marketing-modal-footer">
                <button
                  type="button"
                  className="marketing-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="marketing-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingItem
                      ? "Save Changes"
                      : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}