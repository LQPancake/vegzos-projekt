import './App.css'
import Navbar from './components/Navbar'

function App() {


  return (
    <div>
      <Navbar />

      <main className="p-8">
        <h1 className="text-3xl font-bold">
          Üdv az XYZ Könyvtár oldalán!
        </h1>

        <p className="mt-4 text-gray-500">
          asd
        </p>

<<<<<<< HEAD
=======
        <button
          className="btn btn-primary mt-6"
          type="button"
          onClick={() => {
            resetForm();
            setFormVisible(true);
          }}
        >
          Új könyv felvitele
        </button>

        {formVisible && (
          <Form
            newBook={newBook}
            setNewBook={setNewBook}
            submitHandler={submitHandler}
          />
        )}

        <div className="container">
          {books.map(book => (
            <Card
                key={book.book_id}
                author={book.author}
                title={book.title}
                published_year={book.published_year}
                category={book.category}
                price={book.price}
                onCardDelete={() => onCardDelete(book.book_id)}
                onCardEdit={() => onCardEdit(book.book_id)}
            />
          ))}
        </div>
>>>>>>> 60817d7a155ce60dc078a9528ae8306f4ba8f5e1
      </main>
    </div>
  );
}

export default App;
