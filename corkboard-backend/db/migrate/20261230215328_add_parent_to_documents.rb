class AddParentToDocuments < ActiveRecord::Migration[8.1]
  def change
    add_reference :documents, :parent,
                  type: :uuid,
                  null: true,
                  foreign_key: { to_table: :documents }
  end
end
