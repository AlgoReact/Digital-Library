import { Link } from "react-router-dom";

const AuthBrand = () => {
  return (
    <div className="mb-8 flex flex-col items-center">
      <Link to="/" className="inline-flex items-center justify-center">
        <img
          src="/branding/digital-library-logo-light.png"
          alt="Digital Library"
          className="block h-16 w-auto object-contain dark:hidden sm:h-20"
          draggable="false"
        />
        <img
          src="/branding/digital-library-logo-dark.png"
          alt="Digital Library"
          className="hidden h-16 w-auto object-contain dark:block sm:h-20"
          draggable="false"
        />
      </Link>

      <p className="mt-3 text-center text-sm text-slate-500 dark:text-slate-400">
        Read â€¢ Write â€¢ Discover
      </p>
    </div>
  );
};

export default AuthBrand;
