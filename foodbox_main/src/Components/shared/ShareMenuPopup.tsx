import React, { useState, useRef, useEffect } from "react";
import {
  FaFacebook,
  FaTwitter,
  FaWhatsapp,
  FaInstagram,
  FaLink,
  FaShareAlt,
} from "react-icons/fa";

interface ShareMenuPopupProps {
  url: string;
  title: string;
  description?: string;
  shareBtnClass?: string; // To match Like button's theme
  imageUrl?: string;      // For native image share on mobile browsers
}

const ShareMenuPopup: React.FC<ShareMenuPopupProps> = ({
  url,
  title,
  description,
  shareBtnClass,
  imageUrl,
}) => {
  const [open, setOpen] = useState(false);

  // Add useRef to track popup div
  const popupRef = useRef<HTMLDivElement>(null);

  // useEffect to detect outside clicks
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        popupRef.current &&
        !popupRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  const encodedUrl = encodeURIComponent(url || window.location.href);
  const encodedTitle = encodeURIComponent(
    title + (description ? ` - ${description}` : "")
  );

  // Native Web Share API for image + text sharing on supported mobile browsers
  const handleNativeShare = async () => {
    if (navigator.canShare && imageUrl) {
      try {
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        const file = new File([blob], "dish.jpg", { type: blob.type });

        await navigator.share({
          title,
          text: description,
          files: [file],
          url,
        });
        setOpen(false);
      } catch {
        alert("Share cancelled or failed");
      }
    } else {
      alert("Image sharing is supported only in some mobile browsers!");
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(url || window.location.href);
    setOpen(false);
    alert("Link copied!");
  };

  return (
    <div style={{ position: "relative" }} ref={popupRef}>
      <button
        aria-label="Share"
        onClick={() => setOpen(!open)}
        className={`p-2 rounded-full shadow-md transition-colors duration-200 ${
          shareBtnClass || "bg-white text-gray-700 hover:bg-gray-100"
        }`}
        title="Share"
        type="button"
      >
        <FaShareAlt size={21} />
      </button>

      {open && (
        <div
          style={{
            position: "absolute",
            top: 40,
            right: 0,
            background: "#fff",
            border: "1px solid #ddd",
            borderRadius: 8,
            boxShadow: "0 2px 8px #5552",
            padding: 12,
            minWidth: 200,
            zIndex: 10,
          }}
          role="menu"
          aria-label="Share options"
        >
          <button
            style={{
              display: "flex",
              alignItems: "center",
              border: "none",
              background: "none",
              marginBottom: 8,
              cursor: "pointer",
            }}
            aria-label="Share on WhatsApp"
            onClick={() => window.open(`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`, "_blank")}
            type="button"
          >
            <FaWhatsapp color="#25D366" size={21} />
            <span style={{ marginLeft: 8 }}>WhatsApp</span>
          </button>
          <button
            style={{
              display: "flex",
              alignItems: "center",
              border: "none",
              background: "none",
              marginBottom: 8,
              cursor: "pointer",
            }}
            aria-label="Share on Facebook"
            onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`, "_blank")}
            type="button"
          >
            <FaFacebook color="#1877F3" size={21} />
            <span style={{ marginLeft: 8 }}>Facebook</span>
          </button>
          <button
            style={{
              display: "flex",
              alignItems: "center",
              border: "none",
              background: "none",
              marginBottom: 8,
              cursor: "pointer",
            }}
            aria-label="Share on Twitter"
            onClick={() => window.open(`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`, "_blank")}
            type="button"
          >
            <FaTwitter color="#1DA1F2" size={21} />
            <span style={{ marginLeft: 8 }}>Twitter</span>
          </button>
          <button
            style={{
              display: "flex",
              alignItems: "center",
              border: "none",
              background: "none",
              marginBottom: 8,
              cursor: "pointer",
            }}
            aria-label="Open Instagram"
            onClick={() => window.open("https://www.instagram.com/", "_blank")}
            type="button"
          >
            <FaInstagram color="#C13584" size={21} />
            <span style={{ marginLeft: 8 }}>Instagram</span>
          </button>
          <button
            style={{
              display: "flex",
              alignItems: "center",
              border: "none",
              background: "none",
              marginBottom: 8,
              cursor: "pointer",
            }}
            aria-label="Share with Image"
            onClick={handleNativeShare}
            type="button"
          >
            <FaShareAlt color="#E2623B" size={21} />
            <span style={{ marginLeft: 8 }}>Share with Image</span>
          </button>
          <button
            style={{
              display: "flex",
              alignItems: "center",
              border: "none",
              background: "none",
              cursor: "pointer",
            }}
            aria-label="Copy Link"
            onClick={handleCopy}
            type="button"
          >
            <FaLink color="#333" size={21} />
            <span style={{ marginLeft: 8 }}>Copy Link</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default ShareMenuPopup;
