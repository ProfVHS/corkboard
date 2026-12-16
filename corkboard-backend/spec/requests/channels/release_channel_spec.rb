require "rails_helper"

RSpec.describe ReleaseChannel, type: :channel do
  let(:workspace) { Workspace.create!(name: "Test", owner: member, color: "#ffffff") }
  let(:member) { User.create!(username: "Member", password: "password123", color: "#ffffff") }
  let(:outsider) { User.create!(username: "Outsider", password: "password123", color: "#ffffff") }
  let(:release) { Release.create!(workspace: workspace, name: "v1") }

  before do
    workspace.users << member
  end

  it "allows a workspace member to subscribe" do
    stub_connection current_user: member
    subscribe(release_id: release.id)

    expect(subscription).to be_confirmed
    expect(subscription).to have_stream_from("release_#{release.id}")
  end

  it "rejects a user who is not in the workspace" do
    stub_connection current_user: outsider
    subscribe(release_id: release.id)

    expect(subscription).to be_rejected
    expect(subscription.streams).to be_empty
  end

  it "rejects a non-existent release" do
    stub_connection current_user: member
    subscribe(release_id: SecureRandom.uuid)

    expect(subscription).to be_rejected
  end
end
