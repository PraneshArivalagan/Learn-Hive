import g4f

print("Available models:")
for model_name in dir(g4f.models):
    if not model_name.startswith("_"):
        print("-", model_name)

print("\nAvailable providers:")
for provider_name in dir(g4f.Provider):
    if not provider_name.startswith("_"):
        print("-", provider_name)
