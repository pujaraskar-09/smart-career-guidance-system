package com.smartcareer.backend.dto.ai;

public class AiChatAction {
    private String type;   // "NAVIGATE"
    private String target; // "skills", "roadmap", "resources", "careers", "recommendation", "assessment"
    private String label;  // e.g. "📊 View Skill Gap"

    public AiChatAction() {}

    public AiChatAction(String type, String target, String label) {
        this.type = type;
        this.target = target;
        this.label = label;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getTarget() {
        return target;
    }

    public void setTarget(String target) {
        this.target = target;
    }

    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
    }
}
