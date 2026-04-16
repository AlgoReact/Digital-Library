import { Link } from "react-router-dom";
import logoLight from "../../assets/branding/digital-library-logo-light.png";
import logoDark from "../../assets/branding/digital-library-logo-dark.png";

const sizeClasses = {
  navbar: "h-11 sm:h-12",
  auth: "h-14 sm:h-16",
  hero: "h-16 sm:h-20",
};

const BrandLogo = ({
  to = "/",
  size = "navbar",
  className = "",
  imageClassName = "",
  centered = false,
}) => {
  const heightClass = sizeClasses[size] || sizeClasses.navbar;

  return (
    <Link
      to={to}
      className={`inline-flex items-center ${centered ? "justify-center" : ""} ${className}`}
    >
      <img
        src={logoLight}
        alt="Digital Library"
        className={`block w-auto object-contain dark:hidden ${heightClass} ${imageClassName}`}
        draggable="false"
      />
      <img
        src={logoDark}
        alt="Digital Library"
        className={`hidden w-auto object-contain dark:block ${heightClass} ${imageClassName}`}
        draggable="false"
      />
    </Link>
  );
};

export default BrandLogo;
