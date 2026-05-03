/************************************************
 * @파일명 : chttDscsnEvlPopup.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 7. 11. 오후 4:53:18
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

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
//            console.log(app.lookup("ds260").getRowDataRanged());
//            console.log(app.lookup("dv1").getRowDataRanged());
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                util.Control.redraw(app, "grpData");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    app.lookup('rdb30').deleteAllItems();
    app.lookup('rdb2').deleteAllItems();
    app.lookup('rdb3').deleteAllItems();
    app.lookup('rdb4').deleteAllItems();
    app.lookup('rdb5').deleteAllItems();
    app.lookup('rdb6').deleteAllItems();
    app.lookup('rdb7').deleteAllItems();
    app.lookup('rdb8').deleteAllItems();
//    util.Control.redraw(app, "grpData");

    doList();
    
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    app.close();
}

/*
 * "채팅상담 평가완료" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;

    var ds260 = app.lookup("ds260");
    var select1 = app.lookup("rdb30").value;
    var select2 = app.lookup("rdb2").value;
    var select3 = app.lookup("rdb3").value;
    var select4 = app.lookup("rdb4").value;
    var select5 = app.lookup("rdb5").value;
    var select6 = app.lookup("rdb6").value;
    var select7 = app.lookup("rdb7").value;
    var select8 = app.lookup("rdb8").value;
    console.log("select1 : ", select1);
    ds260.setFilter("CHKLST_QUEST_SN == '"+select1 + "'"
                + "|| CHKLST_QUEST_SN == '"+select2 + "'"
                + "|| CHKLST_QUEST_SN == '"+select3 + "'"
                + "|| CHKLST_QUEST_SN == '"+select4 + "'"
                + "|| CHKLST_QUEST_SN == '"+select5 + "'"
                + "|| CHKLST_QUEST_SN == '"+select6 + "'"
                + "|| CHKLST_QUEST_SN == '"+select7 + "'"
                + "|| CHKLST_QUEST_SN == '"+select8 + "'"
    );
    console.log("ds260 : ", ds260.getRowDataRanged());
    if (ds260.getRowCount() < 8 ) {
        util.Msg.alert(app, "WRN-M014"); // 선택 내용을 확인하세요.
        return false;
    }else {
        if (app.lookup("cmb1").value.length == 0) {
            util.Msg.alert(app, "WRN-M014"); // 선택 내용을 확인하세요.
            return false;
        }
        app. close({
            ds260 : ds260.getRowDataRanged()
        ,   CHTT_OVERAL_RELEVA_SCORE : app.lookup("dmReturn").getValue("CHTT_OVERAL_RELEVA_SCORE")
        });
    }

}
