import { useState } from 'react';
import { Search, ChevronDown, ChevronRight } from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { componentCategories, getComponentsByCategory, searchComponents } from '../data/components';

export default function ComponentLibrary({
  onDragStart,
  categories = componentCategories,
  getComponents = getComponentsByCategory,
  searchFn = searchComponents,
  title = 'Componentes',
  placeholder = 'Buscar componentes...',
  defaultExpanded = ['plc', 'inverter']
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState(defaultExpanded);

  const toggleCategory = (categoryId) => {
    setExpandedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const filteredComponents = searchQuery
    ? searchFn(searchQuery)
    : null;

  const handleDragStart = (event, component) => {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('application/reactflow', JSON.stringify({
      type: 'componentNode',
      component
    }));

    if (onDragStart) {
      onDragStart(component);
    }
  };

  return (
    <div className="component-library">
      <div className="library-header">
        <h2>{title}</h2>
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder={placeholder}
            className="input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="library-content">
        {filteredComponents ? (
          // Search results
          <div className="search-results">
            {filteredComponents.length === 0 ? (
              <div className="empty-state">
                <p>Nenhum componente encontrado</p>
              </div>
            ) : (
              filteredComponents.map((component) => (
                <ComponentCard
                  key={component.id}
                  component={component}
                  onDragStart={handleDragStart}
                />
              ))
            )}
          </div>
        ) : (
          // Category view
          categories.map((category) => {
            const Icon = LucideIcons[category.icon];
            const isExpanded = expandedCategories.includes(category.id);
            const components = getComponents(category.id);

            return (
              <div key={category.id} className="category">
                <div
                  className="category-header"
                  onClick={() => toggleCategory(category.id)}
                >
                  {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  <Icon size={18} style={{ color: category.color }} />
                  <span>{category.name}</span>
                  <span className="category-count">{components.length}</span>
                </div>

                {isExpanded && (
                  <div className="category-content">
                    {components.map((component) => (
                      <ComponentCard
                        key={component.id}
                        component={component}
                        onDragStart={handleDragStart}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function ComponentCard({ component, onDragStart }) {
  const manufacturer = component.manufacturer || 'N/A';
  const price = Number.isFinite(component.price) ? component.price.toFixed(2) : '--';
  const specs = component.specs || {};

  return (
    <div
      className="component-card"
      draggable
      onDragStart={(e) => onDragStart(e, component)}
    >
      <div className="component-card-header">
        <div className="component-manufacturer">{manufacturer}</div>
        <div className="component-price">R$ {price}</div>
      </div>
      <div className="component-name">{component.name}</div>
      <div className="component-type">{component.type}</div>

      <div className="component-specs">
        {Object.entries(specs).slice(0, 3).map(([key, value]) => (
          <div key={key} className="spec-item">
            <span className="spec-key">{key}:</span>
            <span className="spec-value">{value.toString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

