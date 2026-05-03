/************************************************
 * @파일명 : superVisionFileReg.js
 * @프로그램명 :  
 * @작성자 : Cha.Yoon.Hee
 * @작성일자: 2022. 6. 28. 오후 5:07:07
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var sSuperCaseSn  = ""; // 수퍼비전사례일련번호
var sCnsltntId    = ""; // 상담사아이디
var sRlvtYr       = ""; // 해당연도
var sAtfino       = ""; // 첨부파일번호
var sOdrno        = ""; // 차수
//=================================================================================
// [Function]
//================================================================================= 	

///**
// * 목록 데이터 조회 서브미션 호출
// * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
// */
//function doList(psStatus){
//    
//    //조회 서브미션 호출
//    util.Submit.send(app, "subList", function(pbSuccess){
//        if(pbSuccess) {
//            if(psStatus == "save"){
//                //갱신된 데이터가 조회되었습니다.
//                util.Msg.notify(app, "INF-M005");
//            }else{
//                //조회되었습니다.
//                util.Msg.notify(app, "INF-M001");
//            }
//        }
//    });
//}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
        
    // 저장 서브미션 호출
    util.Submit.send(app, "subSaveSuperVisionMm", function(pbSuccess){
        if(pbSuccess){
            
            app.close({type : "save"});
            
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
    
    console.log("voInitValue 000 ::::: " + voInitValue["SUPERV_CASE_SN"]);
    console.log("voInitValue 111 ::::: " + voInitValue["CNSLTNT_ID"]);
    console.log("voInitValue 222 ::::: " + voInitValue["RLVT_YR"]);
    console.log("voInitValue 333 ::::: " + voInitValue["ATFINO"]);
    console.log("voInitValue 444 ::::: " + voInitValue["ODRNO"]);
    
    sSuperCaseSn  = voInitValue["SUPERV_CASE_SN"];
    sCnsltntId    = voInitValue["CNSLTNT_ID"];
    sRlvtYr       = voInitValue["RLVT_YR"];
    sAtfino       = voInitValue["ATFINO"];
    sOdrno        = voInitValue["ODRNO"];
    
    app.lookup("opt4").value = sRlvtYr + "년";
    app.lookup("opt5").value = sOdrno + "차";
    
    var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
    cmnsinglefileupload1.setAppProperty("atfino", sAtfino);
    cmnsinglefileupload1.setAppProperty("atcmflClNm", sOdrno + "차");
    cmnsinglefileupload1.getFiles();
    
    // initValue를 데이터맵에 셋팅
    var dmSearch = app.lookup("dmSearch");
    dmSearch.setValue("SUPERV_CASE_SN", sSuperCaseSn);
    dmSearch.setValue("CNSLTNT_ID", sCnsltntId);
    dmSearch.setValue("RLVT_YR", sRlvtYr);
    dmSearch.setValue("ATFINO", sAtfino);
    dmSearch.setValue("ATCMFL_CL_NM", sOdrno + "차");
    
    // 등록 페이지
    if (voInitValue["mode"] == "CREATE") {
        
        util.Control.setVisible(app, true, ["btn1", "btn2"]);
        
    // 업무지원 - 상담원역량관리 - 수퍼비전 제출을 통해 호출된 상세페이지
    } else if (voInitValue["mode"] == "READ") {
        
        util.Control.setReadOnly(app, true, "grpData");
        util.Control.setVisible(app, true, ["btnUpdate", "btnDelete", "btn2"]);
        
    // 관리자 - 상담원역량관리 - 수퍼비전 관리를 통해 호출된 상세페이지
    } else if (voInitValue["mode"] == "MANAGE - READ") {
        
        util.Control.setReadOnly(app, true, "grpData");
        util.Control.setVisible(app, true, "btn2");
    }
    
}

/*
 * "저장" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 저장 버튼
 */
function onBtn1Click(e){
    var btn1 = e.control;    
    var dmSearch = app.lookup("dmSearch");
    
    var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
    cmnsinglefileupload1.callAppMethod("send", doSave);
    
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    var btnUpdate = e.control;
    
    util.Control.setReadOnly(app, false, "grpData");
    util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]);
    util.Control.setVisible(app, true, ["btn1", "btnCancel"]);
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    
    util.Msg.confirm(app, "제출한 자료를 삭제하시겠습니까?", null, function(){
        
        dmSearch.setValue("ATCMFL_YN", "Y");
        
        util.Submit.send(app, "subDeleteSuperVisionMm", function(){
            
            app.close({type : "delete"});
            
        });
        
    }, function(){
        
    }, "삭제 안내");
}

/*
 * "취소" 버튼(btnCancel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCancelClick(e){
    var btnCancel = e.control;
    
    util.Control.setReadOnly(app, true, "grpData");
    util.Control.setVisible(app, true, ["btnUpdate", "btnDelete"]);
    util.Control.setVisible(app, false, ["btn1", "btnCancel"]);
}

/*
 * "닫기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 목록버튼
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    app.close({type : "close"}); 
    
}
