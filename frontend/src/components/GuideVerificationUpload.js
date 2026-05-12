import React, { useState, useEffect } from "react";

const GuidVerificationUpload = () => {
  const [verificationStatus, setVerificationStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [documentFile, setDocumentFile] = useState(null);
  const [documentType, setDocumentType] = useState("id");
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchVerificationStatus();
  }, []);

  const fetchVerificationStatus = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/verification/status", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setVerificationStatus(data);
      }
    } catch (err) {
      console.error("Error fetching verification status:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("File size must be less than 5MB");
        return;
      }
      setDocumentFile(file);
      setError(null);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!documentFile) {
      setError("Please select a file");
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("document", documentFile);
      formData.append("doc_type", documentType);

      const response = await fetch("/api/verification/upload", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data = await response.json();
      setVerificationStatus(data.verification);
      setDocumentFile(null);
      setError(null);
      alert("Document uploaded successfully! Awaiting admin review.");
    } catch (err) {
      setError(`Upload error: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <div className="section"><p>Loading...</p></div>;

  const status = verificationStatus?.status || "not_submitted";
  const isSubmitted = status !== "not_submitted";

  return (
    <div className="section verification-upload">
      <h2>📋 Guide Verification</h2>

      {/* Status Badge */}
      <div className={`verification-status-badge ${status}`}>
        {status === "not_submitted" && "⏳ Not Submitted"}
        {status === "pending" && "⏳ Pending Review"}
        {status === "approved" && "✅ Approved"}
        {status === "rejected" && "❌ Rejected"}
      </div>

      {/* Rejection Reason */}
      {status === "rejected" && verificationStatus?.admin_note && (
        <div className="rejection-reason">
          <p><strong>Reason for Rejection:</strong></p>
          <p>{verificationStatus.admin_note}</p>
        </div>
      )}

      {/* Upload Form */}
      {(status === "not_submitted" || status === "rejected") && (
        <form onSubmit={handleUpload} className="verification-form">
          <p>Upload required documents to become a verified guide.</p>

          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-group">
            <label>Document Type</label>
            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
            >
              <option value="id">National ID</option>
              <option value="passport">Passport</option>
              <option value="license">License</option>
              <option value="certificate">Tour Guide Certificate</option>
            </select>
          </div>

          <div className="form-group">
            <label>Upload Document (Image or PDF)</label>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={handleFileChange}
              required
              disabled={uploading}
            />
            <small>Maximum file size: 5MB</small>
            {documentFile && (
              <p className="file-name">Selected: {documentFile.name}</p>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={uploading || !documentFile}
          >
            {uploading ? "Uploading..." : "Submit Verification"}
          </button>
        </form>
      )}

      {/* Pending Review Message */}
      {status === "pending" && (
        <div className="verification-pending">
          <p>Your verification is under review by our admin team.</p>
          <p>We'll notify you once the review is complete.</p>
          <p className="submitted-date">
            Submitted: {new Date(verificationStatus.submitted_at).toLocaleDateString()}
          </p>
        </div>
      )}

      {/* Approved Message */}
      {status === "approved" && (
        <div className="verification-approved">
          <p>✅ Your verification has been approved!</p>
          <p>Your listings are now visible to all travelers.</p>
          <p className="reviewed-date">
            Approved: {new Date(verificationStatus.reviewed_at).toLocaleDateString()}
          </p>
        </div>
      )}
    </div>
  );
};

export default GuidVerificationUpload;
