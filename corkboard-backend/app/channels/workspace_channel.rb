class WorkspaceChannel < ApplicationCable::Channel
  def subscribed
    workspace = Workspace.find_by(id: params[:workspace_id])

    if workspace && ability.can?(:read, workspace)
      stream_from "workspace_#{workspace.id}"
    else
      reject
    end
  end
end
