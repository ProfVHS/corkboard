require "rails_helper"

RSpec.describe UserChannel, type: :channel do
  let(:user) { User.create!(username: "User", password: "password123", color: "#ffffff") }
  let(:other) { User.create!(username: "Other", password: "password123", color: "#ffffff") }

  it "streams the current user's own channel" do
    stub_connection current_user: user
    subscribe

    expect(subscription).to be_confirmed
    expect(subscription).to have_stream_from("user_#{user.id}")
  end

  it "ignores a foreign user_id and never streams another user's channel" do
    stub_connection current_user: user
    subscribe(user_id: other.id)

    expect(subscription).to have_stream_from("user_#{user.id}")
    expect(subscription).not_to have_stream_from("user_#{other.id}")
  end
end
