class TasksUsersController < ApplicationController
  before_action :set_task

  def create
    user = @task.workspace.users.find(params[:user_id])
    @task.tasks_users.find_or_create_by!(user: user)
    render json: @task.reload.as_broadcast
  end

  def destroy
    @task.tasks_users.where(user_id: params[:id]).destroy_all
    render json: @task.reload.as_broadcast
  end

  private

  def set_task
    @task = Task.find(params[:task_id])
  end
end