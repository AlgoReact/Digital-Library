import usePageTitle from "../hooks/usePageTitle";

const NotFound = () => {
  usePageTitle("Page not found");

  return (
    <div className="px-4 py-10 text-slate-900 dark:text-white">
      <h1 className="text-3xl font-bold">404</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        Page not found.
      </p>
    </div>
  );
};

export default NotFound;
