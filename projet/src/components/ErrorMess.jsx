import { ArrowPathIcon } from "@heroicons/react/24/outline";

const ErrorMessage = ({ message, onRetry }) => (
  <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
    <div className="text-center">
      <div className="text-red-500 text-5xl mb-4">⚠️</div>
      <h2 className="text-xl font-bold text-gray-800 mb-2">Oops! Something went wrong</h2>
      <p className="text-gray-600 mb-6">{message}</p>
      <button
        onClick={onRetry}
        className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 inline-flex items-center"
      >
        <ArrowPathIcon className="h-5 w-5 mr-2" />
        Try Again
      </button>
    </div>
  </div>
);

export default ErrorMessage;