import { ListViewItem } from ".";
import { Template } from "../../types";

// List view wrapper component with table headers
const ListView = ({
  templates,
  isUserTemplates = false,
  onDelete,
  onUseTemplate,
}: {
  templates: Template[];
  isUserTemplates?: boolean;
  onDelete?: (template: Template) => void;
  onUseTemplate: (templateId: string, isUserTemplate: boolean) => void;
}) => (
  <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
    <table className="min-w-full divide-y divide-gray-100 dark:divide-gray-700">
      <thead className="bg-gray-100 dark:bg-gray-700">
        <tr>
          <th scope="col" className="py-3 px-4 w-20 max-lg:hidden"></th>
          <th
            scope="col"
            className="py-3 px-4 text-left text-xs font-medium font-montserrat text-gray-500 dark:text-gray-400 uppercase tracking-wider"
          >
            Template
          </th>
          <th
            scope="col"
            className="py-3 px-4 text-left text-xs font-medium font-montserrat text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden sm:table-cell w-32"
          >
            Created
          </th>
          <th
            scope="col"
            className="py-3 px-4 text-left text-xs font-medium font-montserrat text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden md:table-cell w-40"
          >
            Author
          </th>
          <th
            scope="col"
            className="py-3 px-4 text-right text-xs font-medium font-montserrat text-gray-500 dark:text-gray-400 uppercase tracking-wider w-24"
          >
            Actions
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
        {templates.length > 0 ? (
          templates.map((template) => (
            <ListViewItem
              key={template.id}
              template={template}
              isUserTemplate={isUserTemplates}
              onDelete={onDelete}
              onUseTemplate={onUseTemplate}
            />
          ))
        ) : (
          <tr>
            <td
              colSpan={5}
              className="py-6 px-4 text-center text-gray-500 dark:text-gray-400"
            >
              No templates found
            </td>
          </tr>
        )}
      </tbody>
    </table>
  </div>
);

export default ListView;
