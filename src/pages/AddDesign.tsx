import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDesigns, useSections, useAuth } from "../context";
import { DesignEditor } from "../components";
import { toast } from "react-toastify";
import { toastStyles } from "../styles";

const AddDesign = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, loading: authLoading } = useAuth();
  const { sections } = useSections();
  const { addDesign } = useDesigns();

  // Get the selected section ID from the location state if available
  const selectedSectionId = location.state?.selectedSectionId;

  const [name, setName] = useState("");
  const [html, setHtml] = useState("");
  const [sectionId, setSectionId] = useState<number | undefined>(
    selectedSectionId
  );
  const [active, setActive] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({
    name: "",
    html: "",
    section: "",
  });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (!authLoading && !currentUser) {
      navigate("/login");
    }
  }, [currentUser, authLoading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Reset field errors
    setFieldErrors({
      name: "",
      html: "",
      section: "",
    });

    let hasErrors = false;
    const newFieldErrors = {
      name: "",
      html: "",
      section: "",
    };

    if (!name.trim()) {
      newFieldErrors.name = "Design name is required";
      hasErrors = true;
    }

    if (!html.trim()) {
      newFieldErrors.html = "HTML content is required";
      hasErrors = true;
    }

    if (!sectionId) {
      newFieldErrors.section = "Please select a section";
      hasErrors = true;
    }

    if (hasErrors) {
      setFieldErrors(newFieldErrors);
      return;
    }

    const selectedSection = sections.find(
      (section) => section.id === sectionId
    );

    if (!selectedSection) {
      setError("Invalid section selected");
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      await addDesign({
        name,
        html,
        active,
        pageSection: selectedSection,
      });
      toast.success("Design added successfully", toastStyles.success);

      navigate("/designs");
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
        toast.error(err.message, toastStyles.error);
      } else {
        setError("An unexpected error occurred");
        toast.error("An unexpected error occurred", toastStyles.error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <title>Add Design - Portfolio Builder</title>
      <meta name="description" content="Add a new design to your portfolio" />
      <div className="ms-2 max-h-screen">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <DesignEditor
          name={name}
          setName={setName}
          html={html}
          setHtml={setHtml}
          sectionId={sectionId}
          setSectionId={setSectionId}
          active={active}
          setActive={setActive}
          sections={sections}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          submitButtonText="Add Design"
          onCancel={() => navigate("/designs")}
          onBackToEditor={() => setShowForm(false)}
          fieldErrors={fieldErrors}
          showForm={showForm}
          setShowForm={setShowForm}
        />
      </div>
    </>
  );
};

export default AddDesign;
