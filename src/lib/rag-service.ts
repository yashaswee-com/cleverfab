import { Document } from "@langchain/core/documents";
import { BaseLanguageModel } from "@langchain/core/language_models/base";
import { Embeddings } from "@langchain/core/embeddings";
import { VectorStore } from "@langchain/core/vectorstores";
import { BaseRetriever } from "@langchain/core/retrievers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import {
  RunnableSequence,
  RunnablePassthrough,
} from "@langchain/core/runnables";
import { StringOutputParser } from "@langchain/core/output_parsers";

// LangChain imports for vector stores
import { MemoryVectorStore } from "langchain/vectorstores/memory";
import { Chroma } from "@langchain/community/vectorstores/chroma";

// LangChain imports for embeddings
import { OpenAIEmbeddings } from "@langchain/openai";

// LangChain imports for text splitters
import {
  RecursiveCharacterTextSplitter,
  CharacterTextSplitter,
  TokenTextSplitter,
} from "@langchain/textsplitters";

// Note: Document loaders are not available in browser environment
// We'll handle file processing directly in the browser

import { RAGConfig, RAGState } from "@/types/clever-fab";

export interface RAGServiceConfig {
  ragConfig: RAGConfig;
  llm: BaseLanguageModel;
}

export class RAGService {
  private config: RAGServiceConfig;
  private vectorStore: VectorStore | null = null;
  private embeddings: Embeddings | null = null;
  private retriever: BaseRetriever | null = null;
  private ragChain: RunnableSequence | null = null;
  private state: RAGState;

  constructor(config: RAGServiceConfig) {
    this.config = config;
    this.state = {
      isEnabled: false,
      isProcessing: false,
      documentsCount: 0,
      vectorStoreReady: false,
    };
  }

  /**
   * Initialize the RAG service with embeddings and vector store
   */
  async initialize(): Promise<void> {
    try {
      this.state.isProcessing = true;

      // Initialize embeddings
      this.embeddings = await this.createEmbeddings();

      // Initialize vector store
      this.vectorStore = await this.createVectorStore();

      // Create retriever
      this.retriever = this.vectorStore.asRetriever({
        k: this.config.ragConfig.retrieval.k,
        searchType: this.config.ragConfig.retrieval.searchType as any,
        filter: this.config.ragConfig.retrieval.filter,
      });

      // Create RAG chain
      this.ragChain = await this.createRAGChain();

      this.state.vectorStoreReady = true;
      this.state.isEnabled = true;
    } catch (error) {
      this.state.error =
        error instanceof Error ? error.message : "Unknown error";
      throw error;
    } finally {
      this.state.isProcessing = false;
    }
  }

  /**
   * Process a document and add it to the vector store
   */
  async processDocument(file: File): Promise<void> {
    if (!this.vectorStore || !this.embeddings) {
      throw new Error("RAG service not initialized");
    }

    try {
      this.state.isProcessing = true;
      this.state.lastProcessedDocument = file.name;

      // Load document based on file type
      const documents = await this.loadDocument(file);

      // Split documents into chunks
      const splitter = this.createTextSplitter();
      const chunks = await splitter.splitDocuments(documents);

      // Add metadata to chunks
      for (const [index, chunk] of chunks.entries()) {
        chunk.metadata = {
          ...chunk.metadata,
          source: file.name,
          chunkIndex: index,
          fileType: file.type,
          uploadDate: new Date().toISOString(),
        };
      }

      // Add documents to vector store
      await this.vectorStore.addDocuments(chunks);

      this.state.documentsCount += chunks.length;
    } catch (error) {
      this.state.error =
        error instanceof Error ? error.message : "Unknown error";
      throw error;
    } finally {
      this.state.isProcessing = false;
    }
  }

  /**
   * Query the RAG system with a question
   */
  async query(question: string): Promise<string> {
    if (!this.ragChain) {
      throw new Error("RAG chain not initialized");
    }

    try {
      const result = await this.ragChain.invoke({ question });
      return result;
    } catch (error) {
      throw new Error(
        `RAG query failed: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Clear all documents from the vector store
   */
  async clearDocuments(): Promise<void> {
    if (!this.vectorStore) {
      throw new Error("Vector store not initialized");
    }

    try {
      // For memory vector store, we need to recreate it
      if (this.config.ragConfig.vectorStore.type === "memory") {
        this.vectorStore = await this.createVectorStore();
        this.retriever = this.vectorStore.asRetriever({
          k: this.config.ragConfig.retrieval.k,
          searchType: this.config.ragConfig.retrieval.searchType as any,
          filter: this.config.ragConfig.retrieval.filter,
        });
        this.ragChain = await this.createRAGChain();
      }

      this.state.documentsCount = 0;
      this.state.lastProcessedDocument = undefined;
    } catch (error) {
      this.state.error =
        error instanceof Error ? error.message : "Unknown error";
      throw error;
    }
  }

  /**
   * Get the current RAG state
   */
  getState(): RAGState {
    return { ...this.state };
  }

  /**
   * Toggle RAG on/off
   */
  toggle(): void {
    this.state.isEnabled = !this.state.isEnabled;
  }

  /**
   * Check if RAG is ready to use
   */
  isReady(): boolean {
    return (
      this.state.isEnabled &&
      this.state.vectorStoreReady &&
      this.ragChain !== null
    );
  }

  /**
   * Create embeddings based on configuration
   */
  private async createEmbeddings(): Promise<Embeddings> {
    const { provider, model, apiKey } = this.config.ragConfig.embeddings;

    switch (provider) {
      case "openai": {
        return new OpenAIEmbeddings({
          model: model || "text-embedding-3-small",
          apiKey: apiKey || process.env.OPENAI_API_KEY,
        });
      }

      case "cohere": {
        // Note: Cohere embeddings not available in current setup
        throw new Error("Cohere embeddings not supported in current setup");
      }

      default: {
        throw new Error(`Unsupported embedding provider: ${provider}`);
      }
    }
  }

  /**
   * Create vector store based on configuration
   */
  private async createVectorStore(): Promise<VectorStore> {
    if (!this.embeddings) {
      throw new Error("Embeddings not initialized");
    }

    const { type, config } = this.config.ragConfig.vectorStore;

    switch (type) {
      case "memory": {
        return new MemoryVectorStore(this.embeddings);
      }

      case "chroma": {
        if (!config.chroma) {
          throw new Error("ChromaDB configuration is required");
        }
        return new Chroma(this.embeddings, {
          collectionName: config.chroma.collectionName,
          url: config.chroma.url,
          ...(config.chroma.apiKey && { apiKey: config.chroma.apiKey }),
        });
      }

      default: {
        throw new Error(`Unsupported vector store type: ${type}`);
      }
    }
  }

  /**
   * Create text splitter based on configuration
   */
  private createTextSplitter() {
    const { chunkSize, chunkOverlap, splitter } =
      this.config.ragConfig.documentProcessing;

    switch (splitter) {
      case "recursive": {
        return new RecursiveCharacterTextSplitter({
          chunkSize,
          chunkOverlap,
        });
      }

      case "character": {
        return new CharacterTextSplitter({
          chunkSize,
          chunkOverlap,
        });
      }

      case "token": {
        return new TokenTextSplitter({
          chunkSize,
          chunkOverlap,
        });
      }

      default: {
        throw new Error(`Unsupported text splitter: ${splitter}`);
      }
    }
  }

  /**
   * Load document based on file type
   */
  private async loadDocument(file: File): Promise<Document[]> {
    const fileType = file.type;
    const fileName = file.name;

    // Create a temporary URL for the file
    const fileUrl = URL.createObjectURL(file);

    try {
      if (fileType === "text/plain" || fileName.endsWith(".txt")) {
        const text = await this.readFileAsText(file);
        return [
          new Document({
            pageContent: text,
            metadata: { source: fileName, type: fileType },
          }),
        ];
      } else if (fileType === "application/pdf" || fileName.endsWith(".pdf")) {
        // For PDF files, we'll need to use a client-side PDF parser
        // For now, we'll show an error message
        throw new Error(
          "PDF processing not yet implemented for browser environment"
        );
      } else if (
        fileType ===
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
        fileName.endsWith(".docx")
      ) {
        // For DOCX files, we'll need to use a client-side DOCX parser
        // For now, we'll show an error message
        throw new Error(
          "DOCX processing not yet implemented for browser environment"
        );
      } else {
        // For unsupported file types, try to read as text
        const text = await this.readFileAsText(file);
        return [
          new Document({
            pageContent: text,
            metadata: { source: fileName, type: fileType },
          }),
        ];
      }
    } catch (error) {
      // If file processing fails, try to read as text as fallback
      try {
        const text = await this.readFileAsText(file);
        return [
          new Document({
            pageContent: text,
            metadata: {
              source: fileName,
              type: fileType,
              note: "Processed as text fallback",
            },
          }),
        ];
      } catch {
        throw new Error(
          `Failed to process file ${fileName}: ${error instanceof Error ? error.message : "Unknown error"}`
        );
      }
    } finally {
      // Clean up the temporary URL
      URL.revokeObjectURL(fileUrl);
    }
  }

  /**
   * Read file as text (fallback for unsupported file types)
   */
  private async readFileAsText(file: File): Promise<string> {
    try {
      return await file.text();
    } catch {
      throw new Error("Failed to read file");
    }
  }

  /**
   * Format documents for RAG chain
   */
  private formatDocs(docs: Document[]): string {
    return docs.map(doc => doc.pageContent).join("\n\n");
  }

  /**
   * Create the RAG chain
   */
  private async createRAGChain(): Promise<RunnableSequence> {
    if (!this.retriever) {
      throw new Error("Retriever not initialized");
    }

    const promptTemplate = ChatPromptTemplate.fromTemplate(
      this.config.ragConfig.ragChain.promptTemplate ||
        `Use the following pieces of context to answer the question at the end.
If you don't know the answer, just say that you don't know, don't try to make up an answer.
Use three sentences maximum and keep the answer as concise as possible.

Context: {context}

Question: {question}

Helpful Answer:`
    );

    return RunnableSequence.from([
      {
        context: this.retriever.pipe(this.formatDocs.bind(this)),
        question: new RunnablePassthrough(),
      },
      promptTemplate,
      this.config.llm,
      new StringOutputParser(),
    ]);
  }
}
