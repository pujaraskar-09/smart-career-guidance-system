package com.smartcareer.backend.dto.ai;

import java.util.ArrayList;
import java.util.List;

public class AiChatResponse {
    private String message;
    private List<String> suggestions = new ArrayList<>();
    private List<AiChatAction> actions = new ArrayList<>();
    private boolean personalized;
    private String modelUsed;

    public AiChatResponse() {}

    public AiChatResponse(String message) {
        this.message = message;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public List<String> getSuggestions() {
        return suggestions;
    }

    public void setSuggestions(List<String> suggestions) {
        this.suggestions = suggestions != null ? suggestions : new ArrayList<>();
    }

    public List<AiChatAction> getActions() {
        return actions;
    }

    public void setActions(List<AiChatAction> actions) {
        this.actions = actions != null ? actions : new ArrayList<>();
    }

    public boolean isPersonalized() {
        return personalized;
    }

    public void setPersonalized(boolean personalized) {
        this.personalized = personalized;
    }

    public String getModelUsed() {
        return modelUsed;
    }

    public void setModelUsed(String modelUsed) {
        this.modelUsed = modelUsed;
    }
}
