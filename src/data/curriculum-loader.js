const requiredOperationFields = ["id", "title", "summary", "complexity", "code"];

function assertString(value, path) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`Curriculum field ${path} must be a non-empty string.`);
  }
}

function validateCurriculum(curriculum) {
  if (curriculum?.schemaVersion !== 1 || !Array.isArray(curriculum?.topics)) {
    throw new Error("Curriculum JSON must use schemaVersion 1 and provide a topics array.");
  }

  assertString(curriculum.root?.id, "root.id");
  assertString(curriculum.root?.title, "root.title");
  const topicIds = new Set();
  const operationIds = new Set();

  curriculum.topics.forEach((topic, topicIndex) => {
    const topicPath = `topics[${topicIndex}]`;
    assertString(topic.id, `${topicPath}.id`);
    assertString(topic.title, `${topicPath}.title`);
    if (topicIds.has(topic.id)) throw new Error(`Duplicate topic id: ${topic.id}`);
    topicIds.add(topic.id);
    if (!Array.isArray(topic.details) || !Array.isArray(topic.operations)) {
      throw new TypeError(`${topicPath} must provide details and operations arrays.`);
    }

    topic.details.forEach((detail, detailIndex) => {
      assertString(detail.title, `${topicPath}.details[${detailIndex}].title`);
      assertString(detail.id, `${topicPath}.details[${detailIndex}].id`);
      assertString(detail.text, `${topicPath}.details[${detailIndex}].text`);
      if (detail.complexity !== undefined) {
        assertString(detail.complexity, `${topicPath}.details[${detailIndex}].complexity`);
      }
      if (detail.code !== undefined) assertString(detail.code, `${topicPath}.details[${detailIndex}].code`);
    });

    topic.operations.forEach((operation, operationIndex) => {
      requiredOperationFields.forEach((field) => assertString(operation[field], `${topicPath}.operations[${operationIndex}].${field}`));
      if (operationIds.has(operation.id)) throw new Error(`Duplicate operation id: ${operation.id}`);
      operationIds.add(operation.id);
    });
  });

  return curriculum;
}

export async function loadCurriculum() {
  const response = await fetch(new URL("./curriculum.json", import.meta.url), { cache: "no-store" });
  if (!response.ok) throw new Error("Unable to load curriculum JSON (" + response.status + ").");
  return validateCurriculum(await response.json());
}
