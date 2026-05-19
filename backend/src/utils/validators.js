export function normalizeTagName(value) {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

function refId(value) {
  return (value?._id || value).toString();
}

export function isProjectMember(project, userId) {
  const id = refId(userId);
  return (
    refId(project.owner) === id ||
    project.members.some((member) => refId(member) === id)
  );
}
