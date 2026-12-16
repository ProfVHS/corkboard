class AddColorToWorkspace < ActiveRecord::Migration[8.1]
  def up
    add_column :workspaces, :color, :string
    Workspace.update_all(color: '#F59E0B')
    change_column_null :workspaces, :color, false
  end

  def down
    remove_column :workspaces, :color
  end
end
