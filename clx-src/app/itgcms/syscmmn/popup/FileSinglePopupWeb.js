/************************************************
 * @파일명 : FileSinglePopup.js
 * @프로그램명 :  
 * @작성자 : Lee.Ji.Seob
 * @작성일자: 2022. 8. 11. 오후 7:30:28
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var atfino = 0;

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
    
    //if(voInitValue){
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
        //util.Control.redraw(app, paCtlId);
    //}
    
    atfino = voInitValue["atfino"];
    var atcmflClNm = voInitValue["atcmflClNm"];
    
    //console.log("atfino", atfino);
    //console.log("atcmflClNm", atcmflClNm);
    
    var cmnSinglefileUpload1 = app.lookup("cmnsinglefileuploadweb1");
    cmnSinglefileUpload1.setAppProperty("atfino", atfino);
    cmnSinglefileUpload1.setAppProperty("atcmflClNm", atcmflClNm);
    cmnSinglefileUpload1.callAppMethod("getFiles");
    
    var cmnSinglefileUpload2 = app.lookup("cmnsinglefileuploadweb2");
    cmnSinglefileUpload2.setAppProperty("atfino", atfino);
    cmnSinglefileUpload2.setAppProperty("atcmflClNm", atcmflClNm);
    cmnSinglefileUpload2.callAppMethod("getFiles");
    
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    var cmnsinglefileupload1 = app.lookup("cmnsinglefileuploadweb1");
    cmnsinglefileupload1.callAppMethod("send", test);
    
}

function test() {
    
    var cmnsinglefileupload1 = app.lookup("cmnsinglefileuploadweb1");
    var cmnsinglefileupload2 = app.lookup("cmnsinglefileuploadweb2");
    
    var atfino1 = cmnsinglefileupload1.getAppProperty("atfino");
    if (atfino1 != null && atfino1 != "" && atfino != atfino1) {
        atfino = atfino1;
        //console.log("atfino1", atfino);
        cmnsinglefileupload2.setAppProperty("atfino", atfino);
    }
    
    cmnsinglefileupload2.callAppMethod("getFiles");
    
    //app.getHost().returnValue = {atfino : atfino};
    
    if (atfino1 == "" || atfino1 == null){
        util.Msg.alert(app, "등록된 첨부파일이 없습니다.", null, function(){}, "첨부파일");
    }else{
        util.Msg.alert(app, "입력하신 파일이 등록되었습니다.\n닫기를 눌러 첨부하시기 바랍니다.", null, function(){}, "파일첨부");
    }
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    app.getHost().returnValue = {atfino : atfino};
    app.close();
}

/*
 * 루트 컨테이너에서 before-unload 이벤트 발생 시 호출.
 * 앱이 언로드되기 전에 발생하는 이벤트 입니다. 취소할 수 있습니다.
 */
function onBodyBeforeUnload(e){
    
    if (app.getHost().returnValue == null) {
        
        //alert("'닫기' 버튼을 사용하여 창을 닫아주시기 바랍니다.");
        
        app.getHost().returnValue = {atfino : atfino};
        app.close();
        
        e.preventDefault();
        
    }
}
