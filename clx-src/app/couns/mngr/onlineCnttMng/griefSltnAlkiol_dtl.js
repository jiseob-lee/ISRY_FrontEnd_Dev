/************************************************
 * @파일명 : griefSltnAlkiol_dtl.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 10. 20. 오후 5:41:31
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var GrpRowCount = 0;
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
function doSave(psStatus){
    
    if(psStatus == "atfinoSave") {
        console.log(psStatus);
        return true;
    } else {
        // 그리드 내 컬럼 유효성 체크
        if (!util.validate(app, "grp1")) return false;
        
        var voInitValue = app.getHostProperty("initValue");    
        console.log("1111:::::::::::::::" + voInitValue["mode"]);
               
    //    var dmGriefSltnAlkoolReg = app.lookup("dmGriefSltnAlkoolReg");
    //    var oDt = dmGriefSltnAlkoolReg.getValue("OPEN_RSVT_DT") 
    //             + app.lookup("cmb2").value + app.lookup("cmb3").value; 
    //             
    //    console.log("오픈계약시간 111 ::::: " + dmGriefSltnAlkoolReg.getValue("OPEN_RSVT_DT"));
    //    console.log("오픈계약시간 222 ::::: " + app.lookup("cmb2").value);
    //    console.log("오픈계약시간 333 ::::: " + app.lookup("cmb3").value);
    //    console.log("오픈계약시간 444 ::::: " + oDt);
    //    
    //    dmGriefSltnAlkoolReg.setValue("OPEN_RSVT_DT", oDt);
                   
        if(voInitValue["mode"] == "I"){
            
            var dmGriefSltnAlkoolReg = app.lookup("dmGriefSltnAlkoolReg");
            var oDt = dmGriefSltnAlkoolReg.getValue("OPEN_RSVT_DT") 
                     + app.lookup("cmb2").value + app.lookup("cmb3").value; 
            dmGriefSltnAlkoolReg.setValue("OPEN_RSVT_DT", oDt);
            
            // 저장 서브미션 호출
            util.Submit.send(app, "subGriefSltnAlkoolInsert", function(pbSuccess){
                if(pbSuccess){
                    util.Msg.notify(app, "INF-M000", "등록 되었습니다.");
                    app.close({type : "Insert"});
                }
            });
            
        }else if(voInitValue["mode"] == "U"){
            
            var dmGriefSltnAlkoolReg = app.lookup("dmGriefSltnAlkoolReg");
            var oDt = dmGriefSltnAlkoolReg.getValue("OPEN_RSVT_DT").substring(0,8) 
                     + app.lookup("cmb2").value + app.lookup("cmb3").value; 
            dmGriefSltnAlkoolReg.setValue("OPEN_RSVT_DT", oDt);
                    
            console.log("오픈계약시간 111 ::::: " + dmGriefSltnAlkoolReg.getValue("OPEN_RSVT_DT").substring(0,8));
            console.log("오픈계약시간 222 ::::: " + app.lookup("cmb2").value);
            console.log("오픈계약시간 333 ::::: " + app.lookup("cmb3").value);
            console.log("오픈계약시간 444 ::::: " + oDt);
        
            // 저장 서브미션 호출
            util.Submit.send(app, "subGriefSltnAlkoolUpdate", function(pbSuccess){
                if(pbSuccess){
                    util.Msg.notify(app, "INF-M000", "수정 되었습니다.");
                    app.close({type : "Update"});
                }
            });            
        }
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
    
        util.Control.setVisible(app, true, ["btnSave", "btn8"]);
       
        // 조회 서브미션 호출
        util.Submit.send(app, "subOnload", function(pbSuccess){
            
            if(pbSuccess){
                
                app.lookup("dmGriefSltnAlkoolReg").setValue("PIC", util.Auth.getUserInfo(app, "USER_NM"));
                util.Control.redraw(app, "grp1");
                
            }
            
        });
       
    }else if(voInitValue["mode"] == "U"){ 
        
        util.Control.setReadOnly(app, true, "grpData");
        util.Control.setVisible(app, true, ["btnUpdate", "btnDelete", "btn8"]);
        
        // 조회 서브미션 호출
        util.Submit.send(app, "subOnload", function(pbSuccess){
           if(pbSuccess){
               var dmSearch = app.lookup("dmSearch");    
                dmSearch.setValue("GRIEF_SLTN_ALKIOL_THMA_SN", voInitValue["GRIEF_SLTN_ALKIOL_THMA_SN"]); // 고민해결백과주제일련번호
                dmSearch.setValue("GRIEF_SLTN_ALKIOL_SN", voInitValue["GRIEF_SLTN_ALKIOL_SN"]); 
                dmSearch.setValue("ATFINO", voInitValue["ATFINO"]);
               
                // 조회 서브미션 호출
                util.Submit.send(app, "subGriefSltnAlkoolUpdateInq", function(pbSuccess){
                    if(pbSuccess){
                        app.lookup("cmnMultifileUpload1").getFiles();
                        //조회되었습니다.
                        util.Msg.notify(app, "INF-M001");                
                        util.Control.redraw(app, "grp1");
                        
                    }
                });         
               util.Control.redraw(app, "grp1");
           }
        });            
    }
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    
    console.log("저장버튼 클릭 시작 :::::" );
    
    var btnSave = e.control;
    
    console.log("cmb1 ::::::::::::::" + app.lookup("cmb1").value);
    
    if(app.lookup("cmb1").value == "") {
        util.Msg.notify(app, "INF-M000", "고민주제를 선택해주세요.");
        return;
    }

    var cmnMultifileUpload1 = app.lookup("cmnMultifileUpload1");
        cmnMultifileUpload1.setAppProperty("atfino", app.lookup("dmGriefSltnAlkoolReg").getValue("ATFINO") );
        //atfinoDtlNo 확인
        cmnMultifileUpload1.callAppMethod("send", doSave);
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 수정버튼
 */
function onBtnUpdateClick(e){
    var btnUpdate = e.control;
    
    console.log("수정버튼 클릭 시작 :::::" );
    
    app.lookup("dmPreUpdateGriefInfo").build(app.lookup("dmGriefSltnAlkoolReg").getDatas());
    
    util.Control.setReadOnly(app, false, "grpData");
    util.Control.setVisible(app, true, ["btnSave", "btnCancel"]);
    util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]);
    
//    if(app.lookup("cmb1").value == "") {
//        util.Msg.notify(app, "INF-M000", "고민주제를 선택해주세요.");
//        return;
//    }
//    
//    var cmnMultifileUpload1 = app.lookup("cmnMultifileUpload1");
//        cmnMultifileUpload1.setAppProperty("atfino", app.lookup("dmGriefSltnAlkoolReg").getValue("ATFINO") );
//        cmnMultifileUpload1.callAppMethod("send", doSave);
        
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 삭제버튼
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    
    util.Msg.confirm(app, "CRM-M016", "고민해결백과 등록", function() {
        // 삭제 서브미션 호출
        util.Submit.send(app, "subGriefSltnAlkoolDelete", function(pbSuccess){
            if(pbSuccess){
                
                app.close({type : "Delete"});
                
            }
        });
    });
}

/*
 * "취소" 버튼(btnCancel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCancelClick(e){
    var btnCancel = e.control;
    
    app.lookup("dmGriefSltnAlkoolReg").build(app.lookup("dmPreUpdateGriefInfo").getDatas());
    
    util.Control.setReadOnly(app, true, "grpData");
    util.Control.setVisible(app, false, ["btnSave", "btnCancel"]);
    util.Control.setVisible(app, true, ["btnUpdate", "btnDelete"]);
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    
    app.close({type : "close"});
}
