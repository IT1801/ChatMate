import os
from langchain_chroma import Chroma
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from backend.core.config import settings

class RAGService:
    def __init__(self):
        # We ensure persistence directory exists
        self.persist_directory = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "chroma_db")
        os.makedirs(self.persist_directory, exist_ok=True)
        
        # Initialize Google GenAI Embeddings
        self.embeddings = GoogleGenerativeAIEmbeddings(
            model="models/gemini-embedding-2", 
            google_api_key=settings.GEMINI_API_KEY
        ) if settings.GEMINI_API_KEY else None
        
        # Initialize Chroma vector store
        if self.embeddings:
            self.vector_store = Chroma(
                collection_name="chatmate_documents",
                embedding_function=self.embeddings,
                persist_directory=self.persist_directory
            )
        else:
            self.vector_store = None
            
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200
        )

    def add_document(self, text: str, source: str = "uploaded_document"):
        if not self.vector_store:
            print("Cannot add document: embeddings not initialized.")
            return False
            
        try:
            chunks = self.text_splitter.split_text(text)
            metadatas = [{"source": source, "chunk_index": i} for i in range(len(chunks))]
            self.vector_store.add_texts(texts=chunks, metadatas=metadatas)
            return True
        except Exception as e:
            print(f"Failed to add document to vector store: {e}")
            return False

    def search(self, query: str, k: int = 3) -> str:
        if not self.vector_store:
            return "Search failed: Embeddings not initialized because GEMINI_API_KEY is missing."
            
        try:
            results = self.vector_store.similarity_search(query, k=k)
            if not results:
                return "No relevant documents found."
                
            formatted_results = []
            for i, doc in enumerate(results):
                source = doc.metadata.get("source", "unknown")
                formatted_results.append(f"--- Document chunk {i+1} (Source: {source}) ---\n{doc.page_content}\n")
                
            return "\n".join(formatted_results)
        except Exception as e:
            return f"Search failed with error: {e}"

rag_service = RAGService()
