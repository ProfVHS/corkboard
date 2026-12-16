require "rails_helper"

RSpec.describe WorkspaceChannel, type: :channel do
  let(:workspace) { Workspace.create!(name: "Test", owner: member, color: "#ffffff") }
  let(:member) { User.create!(username: "Member", password: "password123", color: "#ffffff") }
  let(:outsider) { User.create!(username: "Outsider", password: "password123", color: "#ffffff") }

  before do
    workspace.users << member
  end

  it "allows a workspace member to subscribe" do
    stub_connection current_user: member
    subscribe(workspace_id: workspace.id)

    expect(subscription).to be_confirmed
    expect(subscription).to have_stream_from("workspace_#{workspace.id}")
  end

  it "rejects a user who is not in the workspace" do
    stub_connection current_user: outsider
    subscribe(workspace_id: workspace.id)

    expect(subscription).to be_rejected
  end

  it "rejects a non-existent workspace" do
    stub_connection current_user: member
    subscribe(workspace_id: SecureRandom.uuid)

    expect(subscription).to be_rejected
  end
end
