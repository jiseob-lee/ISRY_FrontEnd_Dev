/************************************************
 * @파일명 : UserLogin.js
 * @프로그램명 :  
 * @작성자 : Lee.Ji.Seob
 * @작성일자: 2021. 12. 6. 오후 4:41:34
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 


//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
}



/*
 * "로그인" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn1 = e.control;
    
    util.Submit.send(app, "subUserLogin", function(){
        //app.lookup("cmbUserWork").selectItem(0);
        //util.Control.redraw(app, ["grp1"]);
        
        var dmLoginResult = app.lookup("dmLoginResult");
        
        if (dmLoginResult.getValue("loginResult") == 1) {
            //alert("로그인에 성공하였습니다.");
            location.reload();
        } else {
            util.Msg.alert(app, "로그인에 실패하였습니다.");
        }
    });
    
}
