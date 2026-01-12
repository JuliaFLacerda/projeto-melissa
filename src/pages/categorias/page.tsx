
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { categories as initialCategories } from '../../mocks/categories';
import { products } from '../../mocks/products';
import Sidebar from '../../components/feature/Sidebar';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface Category {
  id: string;
  name: string;
  order: number;
}

interface SortableCategoryProps {
  category: Category;
  onEdit: (category: Category) => void;
  onDelete: (id: string) => void;
  productsCount: number;
}

function SortableCategory({ category, onEdit, onDelete, productsCount }: SortableCategoryProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: category.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
    >
      <div className="flex items-center gap-4">
        {/* Drag Handle */}
        <button
          {...attributes}
          {...listeners}
          className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-grab active:cursor-grabbing flex-shrink-0"
          title="Arrastar para reordenar"
        >
          <i className="ri-draggable text-xl"></i>
        </button>

        {/* Informações da Categoria */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 mb-1">{category.name}</h3>
          <p className="text-sm text-gray-600">
            {productsCount} {productsCount === 1 ? 'produto' : 'produtos'}
          </p>
        </div>

        {/* Ações */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => onEdit(category)}
            className="w-10 h-10 flex items-center justify-center border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
            title="Editar"
          >
            <i className="ri-edit-line text-lg"></i>
          </button>
          <button
            onClick={() => onDelete(category.id)}
            className="w-10 h-10 flex items-center justify-center border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
            title="Excluir"
          >
            <i className="ri-delete-bin-line text-lg"></i>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Categorias() {
  const navigate = useNavigate();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [categories, setCategories] = useState<Category[]>(() => {
    const savedCategories = localStorage.getItem('categories_data');
    if (savedCategories) {
      return JSON.parse(savedCategories);
    }
    return initialCategories.map((cat, index) => ({ ...cat, order: index }));
  });

  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [error, setError] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    localStorage.setItem('categories_data', JSON.stringify(categories));
  }, [categories]);

  const getProductsCount = (categoryId: string) => {
    const savedProducts = localStorage.getItem('products_data');
    const productsList = savedProducts ? JSON.parse(savedProducts) : products;
    return productsList.filter((p: any) => p.category === categoryId).length;
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setCategories((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        
        const newItems = arrayMove(items, oldIndex, newIndex);
        return newItems.map((item, index) => ({ ...item, order: index }));
      });
    }
  };

  const handleOpenModal = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setCategoryName(category.name);
    } else {
      setEditingCategory(null);
      setCategoryName('');
    }
    setError('');
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCategory(null);
    setCategoryName('');
    setError('');
  };

  const handleSave = () => {
    if (!categoryName.trim()) {
      setError('Nome da categoria é obrigatório');
      return;
    }

    if (editingCategory) {
      // Editar categoria existente
      setCategories(prev =>
        prev.map(cat =>
          cat.id === editingCategory.id
            ? { ...cat, name: categoryName.trim() }
            : cat
        )
      );
      setSuccessMessage('Categoria atualizada com sucesso!');
    } else {
      // Criar nova categoria
      const newCategory: Category = {
        id: Date.now().toString(),
        name: categoryName.trim(),
        order: categories.length
      };
      setCategories(prev => [...prev, newCategory]);
      setSuccessMessage('Categoria criada com sucesso!');
    }

    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
    handleCloseModal();
  };

  const handleDeleteClick = (categoryId: string) => {
    const productsCount = getProductsCount(categoryId);
    
    if (productsCount > 0) {
      setError(`Esta categoria possui ${productsCount} produto(s) vinculado(s). Para excluí-la, altere a categoria desses produtos.`);
      setCategoryToDelete(null);
      setShowDeleteModal(true);
    } else {
      setCategoryToDelete(categoryId);
      setError('');
      setShowDeleteModal(true);
    }
  };

  const handleConfirmDelete = () => {
    if (categoryToDelete) {
      setCategories(prev => {
        const filtered = prev.filter(cat => cat.id !== categoryToDelete);
        return filtered.map((cat, index) => ({ ...cat, order: index }));
      });
      setSuccessMessage('Categoria excluída com sucesso!');
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }
    setShowDeleteModal(false);
    setCategoryToDelete(null);
    setError('');
  };

  const sortedCategories = [...categories].sort((a, b) => a.order - b.order);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar isCollapsed={isSidebarCollapsed} onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)} />
      
      <main className={`flex-1 ${isSidebarCollapsed ? 'ml-20' : 'ml-64'} p-8 transition-all duration-300`}>
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Categorias</h1>
                <p className="text-sm text-gray-600 mt-1">
                  Organize o cardápio do seu restaurante
                </p>
              </div>
              <button
                onClick={() => handleOpenModal()}
                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap cursor-pointer"
              >
                <i className="ri-add-line text-lg"></i>
                <span className="font-medium">Nova Categoria</span>
              </button>
            </div>
          </div>
        </header>

        {/* Success Message */}
        {showSuccess && (
          <div className="fixed top-4 right-4 bg-emerald-600 text-white px-6 py-4 rounded-lg shadow-lg z-50 flex items-center gap-3">
            <i className="ri-check-line text-2xl"></i>
            <span className="font-medium">{successMessage}</span>
          </div>
        )}

        {/* Conteúdo */}
        <div className="p-8">
          {categories.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                <i className="ri-folder-line text-5xl text-gray-400"></i>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Nenhuma categoria cadastrada
              </h2>
              <p className="text-gray-600 mb-6 text-center max-w-md">
                Comece criando sua primeira categoria para organizar o cardápio
              </p>
              <button
                onClick={() => handleOpenModal()}
                className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap cursor-pointer"
              >
                <i className="ri-add-line text-lg"></i>
                <span className="font-medium">Criar Primeira Categoria</span>
              </button>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto">
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 mb-6 flex items-start gap-3">
                <i className="ri-information-line text-emerald-600 text-xl flex-shrink-0 mt-0.5"></i>
                <div>
                  <p className="text-sm text-emerald-900 font-medium mb-1">
                    Arraste as categorias para reordenar
                  </p>
                  <p className="text-sm text-emerald-700">
                    A ordem definida aqui será a mesma exibida no cardápio para os clientes
                  </p>
                </div>
              </div>

              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={sortedCategories.map(cat => cat.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-3">
                    {sortedCategories.map((category) => (
                      <SortableCategory
                        key={category.id}
                        category={category}
                        onEdit={handleOpenModal}
                        onDelete={handleDeleteClick}
                        productsCount={getProductsCount(category.id)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            </div>
          )}
        </div>

        {/* Modal de Criar/Editar */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-xl font-semibold text-gray-900">
                  {editingCategory ? 'Editar Categoria' : 'Nova Categoria'}
                </h3>
              </div>

              <div className="p-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome da Categoria <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={categoryName}
                  onChange={(e) => {
                    setCategoryName(e.target.value);
                    setError('');
                  }}
                  placeholder="Ex: Hambúrgueres, Bebidas, Sobremesas..."
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
                  autoFocus
                />
                {error && (
                  <p className="text-red-500 text-xs mt-2 flex items-center gap-1">
                    <i className="ri-error-warning-line"></i>
                    {error}
                  </p>
                )}
              </div>

              <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
                <button
                  onClick={handleCloseModal}
                  className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  className="px-5 py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {editingCategory ? 'Salvar Alterações' : 'Criar Categoria'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Exclusão */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-xl font-semibold text-gray-900">
                  {categoryToDelete ? 'Confirmar Exclusão' : 'Não é possível excluir'}
                </h3>
              </div>

              <div className="p-6">
                {categoryToDelete ? (
                  <p className="text-gray-700">
                    Tem certeza que deseja excluir esta categoria? Esta ação não pode ser desfeita.
                  </p>
                ) : (
                  <div className="flex items-start gap-3">
                    <i className="ri-error-warning-line text-red-500 text-2xl flex-shrink-0"></i>
                    <p className="text-gray-700">{error}</p>
                  </div>
                )}
              </div>

              <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setCategoryToDelete(null);
                    setError('');
                  }}
                  className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {categoryToDelete ? 'Cancelar' : 'Entendi'}
                </button>
                {categoryToDelete && (
                  <button
                    onClick={handleConfirmDelete}
                    className="px-5 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Excluir Categoria
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
