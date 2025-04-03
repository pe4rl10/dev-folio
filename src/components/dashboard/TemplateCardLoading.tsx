const TemplateCardLoading = () => {
  const array = [crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID()];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {array.map((id) => (
        <div
          key={id}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-md animate-shimmer"
        >
          <div className="h-43 bg-gray-200 dark:bg-gray-700 rounded-t-lg "></div>
          <div className="p-4">
            <div className="h-4 w-35 bg-gray-200 dark:bg-gray-700 rounded mb-2.5"></div>
            <div className="h-4 w-50 bg-gray-200 dark:bg-gray-700 rounded mb-2.5"></div>
            <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded mb-2.5"></div>
            <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default TemplateCardLoading