class AddHideAvatars < ActiveRecord::Migration[8.1]
  def change
    create_enum :hide_avatars_type, ["none", "all", "workspaces", "users"]
    add_column :user_preferences, :hide_avatars, :enum,
               enum_type: :hide_avatars_type, null: false, default: "none"
  end
end
