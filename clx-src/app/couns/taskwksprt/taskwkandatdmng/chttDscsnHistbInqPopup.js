/************************************************
 * @파일명 : chttDscsnHistbInqPopup.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 7. 14. 오후 9:51:05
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
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            var chttDscsnHistb = app.lookup("dsChttDscsnHistb").getRowDataRanged();
            var chttLogUserData = app.lookup("dsChttLogUser").getRowDataRanged();
            
            console.log("chttDscsnHistb: ", chttDscsnHistb);
            console.log("chttLogUserData: ", chttLogUserData);
            
            if (chttLogUserData.length == 0) {
                app.lookup("opt11").value = "Not Found";
            }
            
            util.Control.redraw(app, "grpData");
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

    var voInitValue = app.getHostProperty("initValue");
    console.log("chttDscsnHistbInqPopup voInitValue : ", voInitValue);
    if(voInitValue){
        app.lookup("dmSearch").setValue("CHRO_NO", voInitValue["CHRO_NO"]);
        app.lookup("dmSearch").setValue("WORK_YMD", voInitValue["WORK_YMD"]);

        doList();
    }
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    app.close();
}
