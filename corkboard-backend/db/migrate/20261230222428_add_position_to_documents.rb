class AddPositionToDocuments < ActiveRecord::Migration[8.1]
  def change
    add_column :documents, :position, :integer, null: false, default: 0
    add_index :documents, [:workspace_id, :parent_id, :position]

    remove_foreign_key :documents, :documents, column: :parent_id
    add_foreign_key :documents, :documents, column: :parent_id, on_delete: :nullify
  end
end
