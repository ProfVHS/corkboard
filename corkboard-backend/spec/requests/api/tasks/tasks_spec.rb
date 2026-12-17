require 'rails_helper'

describe "Tasks", type: :request do
  include_context 'task_seed'
  include_context 'release_seed'

  context 'authorization' do
    it "token" do
      check_authentication(:post, "/tasks")
      check_authentication(:post, "/tasks/#{user1_workspace_task.id}/assign")
      check_authentication(:get, "/tasks")
      check_authentication(:put, "/tasks/#{user1_workspace_task.id}")
      check_authentication(:put, "/tasks/#{user1_workspace_task.id}/move_to_next_release")
      check_authentication(:put, "/tasks/#{user1_workspace_task.id}/move")
      check_authentication(:put, "/tasks/#{user1_workspace_task.id}/block")
      check_authentication(:delete, "/tasks/#{user1_workspace_task.id}")
      check_authentication(:delete, "/tasks/#{user1_workspace_task.id}/unblock")
      check_authentication(:delete, "/tasks/#{user1_workspace_task.id}/unassign")
    end

    it "permission" do
      [user5, superadmin].each do |user|
        check_permission(:post, "/tasks", user, { name: "New Task", release_id: user1_workspace_release.id, workspace_id: user1_workspace.id })
        check_permission(:post, "/tasks/#{user1_workspace_task.id}/assign", user, { user_id: user1.id })
        check_permission(:get, "/tasks", user, { release_id: user1_workspace_release.id })
        check_permission(:put, "/tasks/#{user1_workspace_task.id}", user, { name: "Update Name", status: "in_progress", priority: "high", order: 2, user_id: user2.id })
        check_permission(:put, "/tasks/#{user1_workspace_task.id}/move_to_next_release", user)
        check_permission(:put, "/tasks/#{user1_workspace_task.id}/move", user, { position: 0, status: "backlog", release_id: nil })
        check_permission(:put, "/tasks/#{user1_workspace_task.id}/block", user, { blocked_by_ids: [user1.id] })
        check_permission(:delete, "/tasks/#{user1_workspace_task.id}", user)
        check_permission(:delete, "/tasks/#{user1_workspace_task.id}/unblock", user, { blocked_by_ids: [user1.id] })
        check_permission(:delete, "/tasks/#{user1_workspace_task.id}/unassign", user, { user_id: user1.id })
      end
    end

    it "params" do
      expect(TasksController::ALLOWED_PARAMS.to_json).to match_json_snapshot("allowed_params")
    end
  end

  context "functionality" do
    it "create" do
      # user can create task in release
      post "/tasks", params: { name: "New Task", status: "todo", release_id: user1_workspace_release.id, workspace_id: user1_workspace.id }, headers: auth_headers(user1)
      expect(response.body).to match_json_snapshot("created_task_user1_workspace_release")

      # user can create task in backlog
      post "/tasks", params: { name: "New Task", status: "backlog", workspace_id: user1_workspace.id }, headers: auth_headers(user1)
      expect(response.body).to match_json_snapshot("created_task_backlog_user1_workspace_release")

      # user can create second task in release (to see if position column works automatically)
      post "/tasks", params: { name: "New Task", status: "todo", release_id: user1_workspace_release.id, workspace_id: user1_workspace.id }, headers: auth_headers(user1)
      expect(response.body).to match_json_snapshot("created_task_second_user1_workspace_release")

      # user can assign user to task
      assigned_task = Task.create!(name: "Assigned task", workspace: second_user1_workspace, users: [user1], position: 0, status: "backlog")
      post "/tasks/#{assigned_task.id}/assign", params: { user_id: user3.id }, headers: auth_headers(user1)
      expect(response.body).to match_json_snapshot("assigned_task_user1_workspace_release")
    end

    it "fetch" do
      # user can fetch tasks (board)
      get "/tasks", params: { release_id: user1_workspace_release.id }, headers: auth_headers(user1)
      expect(response.body).to match_json_snapshot("tasks_user1_workspace_release")
    end

    it "update" do
      # user can update task
      put "/tasks/#{user1_workspace_task.id}", params: { name: "Update Name", status: "in_progress", priority: "high", start_date: "2022-10-08", due_date: "2022-10-18", order: 2 }, headers: auth_headers(user1)
      expect(response.body).to match_json_snapshot("updated_task_user1_workspace_release")

      # user moves task from other release
      put "/tasks/#{user1_workspace_task.id}/move_to_next_release", params: { open_release_id: user1_workspace_release.id }, headers: auth_headers(user1)
      expect(response.body).to match_json_snapshot("moved_to_next_release_task_user1_workspace_release")
      expect(Task.where(release_id: user1_workspace_release.id).count).to eq(1)
      expect(Task.where(release_id: user1_workspace_release_two.id).count).to eq(2)

      # user moves task from backlog
      put "/tasks/#{user1_workspace_backlog_task.id}/move_to_next_release", params: { open_release_id: user1_workspace_release.id }, headers: auth_headers(user1)
      expect(response.body).to match_json_snapshot("moved_from_backlog_to_next_release_task_user1_workspace_release")

      # user moves task from backlog with open next release
      put "/tasks/#{user1_workspace_backlog_task2.id}/move_to_next_release", params: { open_release_id: user1_workspace_release_two.id }, headers: auth_headers(user1)
      expect(response.body).to match_json_snapshot("from_backlog_to_next")

      # user can block task
      put "/tasks/#{user1_workspace_task.id}/block", params: { blocked_by_ids: [user1_workspace_task_two.id, user1_workspace_task_three.id] }, headers: auth_headers(user1)
      expect(response.body).to match_json_snapshot("blocked_task_user1_workspace")

      Task.create!(name: "User1 Backlog Task 4", workspace: user1_workspace, release: nil, users: [], status: "backlog")
      # user can move (change) task position in column
      put "/tasks/#{user1_workspace_backlog_task3.id}/move", params: { position: 0 }, headers: auth_headers(user1)
      expect(response.body).to match_json_snapshot("move_position_task_user1_workspace")

      # user can move task to other column
      put "/tasks/#{user1_workspace_backlog_task3.id}/move", params: { status: "review_pending", release_id: user1_workspace_release.id }, headers: auth_headers(user1)
      expect(response.body).to match_json_snapshot("move_status_task_user1_workspace")
    end

    it "move" do
      # user moved blocking task to other than accepted
      put "/tasks/#{user1_workspace_task.id}/move", params: { status: "review_pending" }, headers: auth_headers(user1)
      expect(response.body).to match_json_snapshot("move_blocking_task_to_other_user1_workspace")

      # user moved blocking task to accepted
      put "/tasks/#{user1_workspace_task.id}/move", params: { status: "accepted" }, headers: auth_headers(user1)
      expect(response.body).to match_json_snapshot("move_blocking_task_to_accepted_user1_workspace")
    end

    it "delete" do
      # user can delete task
      delete "/tasks/#{user1_workspace_task.id}", headers: auth_headers(user1)
      expect(Task.where(release_id: user1_workspace_release.id).count).to eq(1)

      # user can unassign user from task
      unassigned_task = Task.create!(name: "Assigned task", workspace: second_user1_workspace, users: [user1, user3], position: 0, status: "backlog")
      delete "/tasks/#{unassigned_task.id}/unassign", params: { user_id: user3.id }, headers: auth_headers(user1)
      expect(response.body).to match_json_snapshot("unassigned_task_user1_workspace_release")

      # user can unblock task
      delete "/tasks/#{user1_workspace_blocked_task.id}/unblock", params: { blocked_by_ids: [user1_workspace_task.id] }, headers: auth_headers(user1)
      expect(response.body).to match_json_snapshot("unblocked_task_user1_workspace")
    end
  end
end
