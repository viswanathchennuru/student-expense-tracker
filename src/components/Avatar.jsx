import { useState } from "react";

const Avatar = ({ 
  photoURL, 
  displayName = "User", 
  size = "40px", 
  className = "" 
}) => {
  const [imageError, setImageError] = useState(false);
  
  // Get first letter of display name
  const firstLetter = (displayName || "U").charAt(0).toUpperCase();
  
  // If no photoURL or image failed to load, show fallback avatar
  if (!photoURL || imageError) {
    return (
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: `calc(${size} * 0.4)`,
          color: "#ffffff",
          fontWeight: "700",
          border: `3px solid var(--accent-purple)`,
          flexShrink: 0,
        }}
        title={displayName}
        className={className}
      >
        {firstLetter}
      </div>
    );
  }

  // Display image with error handling
  return (
    <img
      src={photoURL}
      alt={displayName}
      onError={() => setImageError(true)}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        border: "3px solid var(--accent-purple)",
        objectFit: "cover",
        flexShrink: 0,
      }}
      className={className}
      title={displayName}
    />
  );
};

export default Avatar;
