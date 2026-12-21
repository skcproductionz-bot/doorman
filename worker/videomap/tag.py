"""Describe a keyframe with OpenCLIP (MIT) zero-shot labels. Labels are hints for the AI, never facts."""
import numpy as np

LABELS = {
    "shot": ["an extreme close-up", "a close-up of a face", "a medium shot of a person", "a wide shot", "an aerial drone shot", "a shot with no people"],
    "place": ["indoors in a room", "a city street at night", "outdoors in nature", "a studio", "a stage with lights", "a car interior", "a rooftop"],
    "light": ["bright daylight", "warm golden light", "dark low-key light", "neon lights", "harsh flash light"],
}

class Tagger:
    def __init__(self, model="ViT-B-32", pretrained="laion2b_s34b_b79k"):
        import open_clip, torch
        self.torch = torch
        self.model, _, self.pre = open_clip.create_model_and_transforms(model, pretrained=pretrained)
        self.tok = open_clip.get_tokenizer(model)
        self.model.eval()
        with torch.no_grad():
            self.text = {k: self._norm(self.model.encode_text(self.tok(v))) for k, v in LABELS.items()}

    def _norm(self, x):
        return x / x.norm(dim=-1, keepdim=True)

    def tags(self, bgr) -> dict:
        from PIL import Image
        import cv2
        img = self.pre(Image.fromarray(cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB))).unsqueeze(0)
        with self.torch.no_grad():
            f = self._norm(self.model.encode_image(img))
        res = {}
        for k, t in self.text.items():
            p = (100 * f @ t.T).softmax(dim=-1)[0].numpy()
            i = int(np.argmax(p))
            res[k] = {"label": LABELS[k][i], "confidence": round(float(p[i]), 2)}
        return res
