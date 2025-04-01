interface EmptyTemplateStateProps {
  message: string;
  subMessage?: string;
}

const EmptyTemplateState = ({ message, subMessage }: EmptyTemplateStateProps) => (
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8 text-center border border-gray-100 dark:border-gray-700">
    <div className="text-gray-500 dark:text-gray-400">
      <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
      </svg>
      <p className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">{message}</p>
      {subMessage && <p className="text-sm text-gray-500 dark:text-gray-400">{subMessage}</p>}
    </div>
  </div>
);

export default EmptyTemplateState;