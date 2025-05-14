import { useCallback, useEffect, useRef, useState } from "react";
import { FaChevronDown, FaFilter, FaSearch, FaSortAmountDown } from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";
import { DesignCard, Loading } from "../components";
import { useAuth, useDesigns, useSections } from "../context";
import { Design, SortOption } from "../types";
import { FiPlus } from "react-icons/fi";
import { sortOptions } from "../constants";

const Designs = () => {
  const { currentUser, loading: authLoading } = useAuth();
  const { sections, isLoading: sectionsLoading } = useSections();
  const {
    designs,
    isLoading: designsLoading,
    getDesignsBySectionName,
  } = useDesigns();
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const sortDropdownRef = useRef<HTMLDivElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [activeTab, setActiveTab] = useState<string>("all");
  const [filteredDesigns, setFilteredDesigns] = useState<Design[]>([]);
  const [refreshKey, setRefreshKey] = useState(0); // Added for animation refresh
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentSort, setCurrentSort] = useState<SortOption>(sortOptions[0]);

  
  const getActiveTabName = useCallback(() => {
    if (activeTab === "all") return "All Designs";
    const section = sections.find((s) => s.id.toString() === activeTab);
    return section ? section.name : "All Designs";
  }, [activeTab, sections]);

  useEffect(() => {
    if (!authLoading && !currentUser) {
      navigate("/login");
    }
  }, [currentUser, authLoading, navigate]);

  // Check location state for selected section
  useEffect(() => {
    const locationState = location.state as { selectedSection?: string } | null;
    
    if (locationState?.selectedSection) {
      setActiveTab(locationState.selectedSection);
      // Clear the state after using it to prevent it from persisting on refresh
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);

  useEffect(() => {
    let result: Design[] = [];

    if (activeTab === "all") {
      result = designs;
    } else {
      result = getDesignsBySectionName(getActiveTabName());
    }

    // Filter by search query if it exists
    if (searchQuery.trim()) {
      result = result.filter((design) =>
        design.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply sorting
    result = sortDesigns([...result], currentSort.id);

    setFilteredDesigns(result);
    
  }, [activeTab, designs, getDesignsBySectionName, searchQuery, currentSort, getActiveTabName]);

  // Sort designs based on selected sort option
  const sortDesigns = (designsToSort: Design[], sortId: string) => {
    switch (sortId) {
      case "newest":
        return [...designsToSort].reverse(); // Newest first (reversed)
      case "oldest":
        return designsToSort; // Oldest first (default order)
      case "az":
        return [...designsToSort].sort((a, b) => a.name.localeCompare(b.name)); // Alphabetical A-Z
      case "za":
        return [...designsToSort].sort((a, b) => b.name.localeCompare(a.name)); // Alphabetical Z-A
      default:
        return designsToSort;
    }
  };

  // Separate effect to only refresh animations when tab or search changes
  useEffect(() => {
    // Refresh the key to restart animations when tab or search changes
    setRefreshKey((prev) => prev + 1);
  }, [activeTab, searchQuery, currentSort]);

  useEffect(() => {
    // Close dropdowns when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
      
      if (
        sortDropdownRef.current &&
        !sortDropdownRef.current.contains(event.target as Node)
      ) {
        setSortDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Debounce search input
  const handleSearchInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);

    // Clear any existing timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Set a new timer
    debounceTimerRef.current = setTimeout(() => {
      setSearchQuery(value);
    }, 300); // 300ms debounce time
  };

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  const handleAddDesign = () => {
    // Navigate to the add design page with the selected section ID if a specific section is selected
    if (activeTab !== "all") {
      navigate("/designs/add", {
        state: { selectedSectionId: Number(activeTab) },
      });
    } else {
      navigate("/designs/add");
    }
  };

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    setDropdownOpen(false);
  };

  const handleSortChange = (sortOption: SortOption) => {
    setCurrentSort(sortOption);
    setSortDropdownOpen(false);
  };

  const loading = authLoading || sectionsLoading || designsLoading;

  if (loading) {
    return <Loading message="Loading designs..." />;
  }

  return (
    <>
      <title>Designs - Portfolio Builder</title>
      <meta
        name="description"
        content="Designs is a place where you can create, view, edit and delete your designs for different sections of your portfolio"
      />
      <div className="overflow-y-auto max-h-[91dvh] mt-14">
        <div className="max-container pt-8 padding-x">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
            <h1 className="text-3xl font-montserrat font-bold text-gray-800 dark:text-white mb-4 md:mb-0 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text">
              Designs
            </h1>
            <button
              type="button"
              onClick={handleAddDesign}
              className="flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 font-proxima-nova text-lg text-white rounded-md cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-lg"
            >
              <FiPlus className="mr-2" />
              Add New Design
            </button>
          </div>

          <p className="font-proxima-nova text-lg text-gray-600 dark:text-gray-400 mb-4">
            Browse and manage design templates for different sections of your
            portfolio.
          </p>

          <div className="flex flex-col md:flex-row justify-between gap-4 max-md:mb-4">
            {/* Dropdown for mobile/tablet */}
            <div
              className="md:hidden relative font-proxima-nova w-full"
              ref={dropdownRef}
            >
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="w-full flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200"
              >
                <div className="flex items-center">
                  <FaFilter className="mr-2 text-indigo-500" />
                  <span className="font-medium text-gray-700 dark:text-gray-200">
                    {getActiveTabName()}
                  </span>
                </div>
                <FaChevronDown
                  className={`text-gray-500 transition-transform duration-300 ${
                    dropdownOpen ? "transform rotate-180" : ""
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div className="absolute z-10 mt-1 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg overflow-hidden transition-all duration-200 transform origin-top scale-100">
                  <div className="max-h-60 overflow-y-auto py-1">
                    <button
                      type="button"
                      onClick={() => handleTabChange("all")}
                      className={`w-full text-left px-4 py-3 ${
                        activeTab === "all"
                          ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
                          : "text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                      }`}
                    >
                      All Designs
                    </button>

                    {sections.map((section) => (
                      <button
                        key={section.id}
                        type="button"
                        onClick={() => handleTabChange(section.id.toString())}
                        className={`w-full text-left px-4 py-3 ${
                          activeTab === section.id.toString()
                            ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
                            : "text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                        }`}
                      >
                        {section.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Tabs for desktop */}
          <div className="border-b border-gray-200 dark:border-gray-700 mb-6 hidden md:block">
            <nav className="flex flex-wrap -mb-px">
              <button
                type="button"
                onClick={() => setActiveTab("all")}
                className={`mr-4 py-2 px-4 font-proxima-nova font-semibold transition-all duration-200 cursor-pointer ${
                  activeTab === "all"
                    ? "border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400"
                    : "text-gray-500 hover:text-indigo-600 dark:text-gray-300 dark:hover:text-indigo-400 border-b-2 border-transparent hover:border-indigo-400"
                }`}
              >
                All Designs
              </button>

              {sections.sort((a, b) => a.order - b.order).map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setActiveTab(section.id.toString())}
                  className={`mr-4 py-2 px-4 font-proxima-nova font-semibold transition-all duration-200 cursor-pointer ${
                    activeTab === section.id.toString()
                      ? "border-b-2 border-indigo-500 text-indigo-600 dark:text-indigo-400"
                      : "text-gray-500 hover:text-indigo-600 dark:text-gray-300 dark:hover:text-indigo-400 border-b-2 border-transparent hover:border-indigo-400"
                  }`}
                >
                  {section.name}
                </button>
              ))}
            </nav>
          </div>
          <div className="flex flex-row justify-between gap-4 mb-8">
            {/* Search bar */}
            <div className="relative w-1/2 lg:w-1/3">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <FaSearch className="text-gray-500 dark:text-gray-400" />
              </div>
              <input
                type="text"
                value={inputValue}
                onChange={handleSearchInputChange}
                placeholder="Search designs..."
                className="pl-10 pr-4 py-2 font-proxima-nova rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 w-full focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200"
              />
            </div>

            {/* Sort dropdown */}
            <div
              className="relative w-1/2 lg:w-auto"
              ref={sortDropdownRef}
            >
              <button
                type="button"
                onClick={() => setSortDropdownOpen(!sortDropdownOpen)}
                className="w-full flex items-center justify-between px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all duration-200"
              >
                <div className="flex items-center">
                  <FaSortAmountDown className="mr-2 text-indigo-500 max-lg:hidden"/>
                  <span className="text-gray-700 dark:text-gray-200 max-lg:text-sm">
                    {currentSort.label}
                  </span>
                </div>
                <FaChevronDown
                  className={`ml-2 text-gray-500 transition-transform duration-300 ${
                    sortDropdownOpen ? "transform rotate-180" : ""
                  }`}
                />
              </button>

              {sortDropdownOpen && (
                <div className="absolute right-0 z-10 mt-1 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg overflow-hidden transition-all duration-200 transform origin-top scale-100">
                  <div className="py-1">
                    {sortOptions.map((option) => (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => handleSortChange(option)}
                        className={`w-full text-left px-4 py-2 ${
                          currentSort.id === option.id
                            ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
                            : "text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                        } transition-colors duration-150`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Design Cards */}
          {filteredDesigns.length > 0 ? (
            <div
              key={refreshKey}
              className="flex flex-wrap md:flex-row flex-col gap-6 pb-6"
            >
              {filteredDesigns.map((design, index) => (
                <DesignCard
                  key={design.docId}
                  design={design}
                  animationDelay={index * 100}
                />
              ))}
            </div>
          ) : (
            <div className="font-proxima-nova text-lg text-center py-14 bg-gray-50/50 dark:bg-gray-800/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50 backdrop-blur-sm">
              <p className="text-gray-600 dark:text-gray-400">
                {searchQuery.trim()
                  ? "No designs found matching your search. Try different keywords."
                  : activeTab === "all"
                  ? 'No designs found. Click "Add New Design" to create one.'
                  : `No designs found for this section. Click "Add New Design" to create one.`}
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Designs;
