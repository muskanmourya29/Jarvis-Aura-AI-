from command_processor import process_command

def introduce_aura():
    print("hello ! I am AURA AI")
    print("I am your personal assistant")
    print("Type 'exit to stop me.")

def start_aura():

    introduce_aura()
    while True:
     name=input("\nYou:")
     response=process_command(name)
     print("AURA:",response)

     if name.lower().strip()=="exit":
        break

if __name__=="__main__":
 start_aura()