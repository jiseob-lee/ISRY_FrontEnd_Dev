/************************************************
 * @파일명 : griefSltnAlkiolThma_dtl.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 10. 20. 오후 5:23:58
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
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    var voInitValue = app.getHostProperty("initValue");
    var eventType = voInitValue["mode"];
    console.log("1111:::::::::::::::" + voInitValue["mode"]);
            
    if(voInitValue["mode"] == "I"){
        // 저장 서브미션 호출
        util.Submit.send(app, "subGriefSltnAlkoolThemaInsert", function(pbSuccess){
            if(pbSuccess){
//                util.Msg.notify(app, "INF-M000", "등록 되었습니다.");
                app.close({type : "Insert"});
            }
        });
        
    } else if(voInitValue["mode"] == "U"){
        // 저장 서브미션 호출
        util.Submit.send(app, "subGriefSltnAlkoolThemaUpdate", function(pbSuccess){
            if(pbSuccess){
//                util.Msg.notify(app, "INF-M000", "수정 되었습니다.");
                app.close({type : "Update"});
            }
        });            
    }
    
    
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
    console.log("voInitValue 000 ::::: " + voInitValue["mode"]);
    console.log("voInitValue 111 ::::: " + voInitValue["GRIEF_SLTN_ALKIOL_THMA_SN"]);
    console.log("voInitValue 222 ::::: " + voInitValue["ATFINO"]);
    
    if(voInitValue["mode"] == "I"){ // 등록
    
        util.Control.setReadOnly(app, false, "grpData");
        
        util.Control.setVisible(app, true, ["btnSave", "btn8"]);
        util.Control.setVisible(app, false, ["btnUpdate", "btnDelete", "btnRestore"]);
        
    }else if(voInitValue["mode"] == "U"){
        
        util.Control.setReadOnly(app, true, "grpData");
        
        util.Control.setVisible(app, true, ["btnUpdate", "btnDelete", "btn8"]);
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        
        var dmSearch = app.lookup("dmSearch");    
        dmSearch.setValue("GRIEF_SLTN_ALKIOL_THMA_SN", voInitValue["GRIEF_SLTN_ALKIOL_THMA_SN"]); // 고민해결백과주제일련번호
        dmSearch.setValue("ATFINO", voInitValue["ATFINO"]);
            
        console.log("111 ::::: " + voInitValue["GRIEF_SLTN_ALKIOL_THMA_SN"]);
        console.log("222 ::::: " + voInitValue["ATFINO"]);
       
        // 조회 서브미션 호출
        util.Submit.send(app, "subGriefSltnAlkoolThemaUpdateInq", function(pbSuccess){
            if(pbSuccess){
                app.lookup("cmnsinglefileupload1").getFiles();
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");                
                util.Control.redraw(app, "grp1");
                
            }
        });         
    }
    
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    
    app.close({type : "btnClose"});
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 저장버튼
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    console.log("저장버튼 클릭 시작 :::::" );
    
    if(!util.validate(app, "ipb1")) return false;
    if(!util.validate(app, "ipb2")) return false;
    
//    if(app.lookup("ipb1").value == "") {
//        util.Msg.notify(app, "INF-M000", "주제를 입력해주세요.");
//        return;
//    }
//    if(app.lookup("ipb2").value == "") {
//        util.Msg.notify(app, "INF-M000", "설명을 입력해주세요.");
//        return;
//    }
    var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
        cmnsinglefileupload1.setAppProperty("atfino", app.lookup("dmGriefSltnAlkoolThemaReg").getValue("ATFINO") );
        cmnsinglefileupload1.callAppMethod("send", doSave);
    
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 삭제버튼
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    
    util.Msg.confirm(app, "CRM-M002", null, function() {
        // 삭제 서브미션 호출
        util.Submit.send(app, "subGriefSltnAlkoolThemaDelete", function(pbSuccess){
            if(pbSuccess){
                
                app.close({type : "D"});
                
            }
        });
    });
    
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 수정버튼
 */
function onBtnUpdateClick(e){
    var btnUpdate = e.control;
    
    util.Control.setReadOnly(app, false, "grpData");
        
    util.Control.setVisible(app, true, ["btnSave", "btnRestore", "btn8"]);
    util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]);
    
//    if(app.lookup("ipb1") == "") {
//        util.Msg.notify(app, "INF-M000", "주제를 입력해주세요.");
//        return;
//    }
//    if(app.lookup("ipb2") == "") {
//        util.Msg.notify(app, "INF-M000", "설명을 입력해주세요.");
//        return;
//    }
//    var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
//        cmnsinglefileupload1.setAppProperty("atfino", app.lookup("dmGriefSltnAlkoolThemaReg").getValue("ATFINO") );
//        cmnsinglefileupload1.callAppMethod("send", doSave);
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    util.Submit.send(app, "subGriefSltnAlkoolThemaUpdateInq", function(pbSuccess){
        if(pbSuccess){
            app.lookup("cmnsinglefileupload1").getFiles();
            
            util.Control.redraw(app, "grp1");
            
        }
    });
    
    util.Control.setReadOnly(app, true, "grpData");
        
    util.Control.setVisible(app, true, ["btnUpdate", "btnDelete", "btn8"]);
    util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
}
