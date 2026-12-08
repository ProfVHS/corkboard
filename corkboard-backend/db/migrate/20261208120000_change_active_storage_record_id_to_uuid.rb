# Users and workspaces use UUID primary keys, but Active Storage was installed
# with bigint record_id, so attachments could never point at the right record.
# Existing attachment rows hold mangled ids and are unusable, so they are removed.
class ChangeActiveStorageRecordIdToUuid < ActiveRecord::Migration[8.1]
  def up
    execute "DELETE FROM active_storage_attachments"

    remove_index :active_storage_attachments, name: "index_active_storage_attachments_uniqueness"
    remove_column :active_storage_attachments, :record_id
    add_column :active_storage_attachments, :record_id, :uuid, null: false
    add_index :active_storage_attachments, [:record_type, :record_id, :name, :blob_id],
              name: "index_active_storage_attachments_uniqueness", unique: true
  end

  def down
    execute "DELETE FROM active_storage_attachments"

    remove_index :active_storage_attachments, name: "index_active_storage_attachments_uniqueness"
    remove_column :active_storage_attachments, :record_id
    add_column :active_storage_attachments, :record_id, :bigint, null: false
    add_index :active_storage_attachments, [:record_type, :record_id, :name, :blob_id],
              name: "index_active_storage_attachments_uniqueness", unique: true
  end
end
