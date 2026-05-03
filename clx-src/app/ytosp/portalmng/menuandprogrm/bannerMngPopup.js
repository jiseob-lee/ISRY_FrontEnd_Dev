/************************************************
 * @파일명 : bannermngpopup.js
 * @프로그램명 :  
 * @작성자 : Kim.Hai.Ryong
 * @작성일자: 2023. 8. 22. 오후 2:18:36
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
 * 배너 등록
 */
function doSave(){
    
//    console.log(saveType);
    
    util.Msg.confirm(app, "배너 등록을 하시겠습니까?", null, function(){
        
        // 저장 서브미션 호출
        util.Submit.send(app, "subSave", function(pbSuccess){
            if(pbSuccess){
                util.Msg.notify(app, "INF-M000", "등록 되었습니다.");
                app.close({type : "Success"});
            } else {
                util.Msg.alert(app, "Error 발생.", null, null, '등록 실패 안내');
            }
        });
        
    });
    
}

/**
 * 배너 수정
 */
function doUpdate(){
    
    util.Msg.confirm(app, "변경된 내용을 저장 하시겠습니까?", null, function(){
        
        // 저장 서브미션 호출
        util.Submit.send(app, "subUpdate", function(pbSuccess){
            if(pbSuccess){
                util.Msg.notify(app, "INF-M000", "수정 되었습니다.");
                app.close({type : "Success"});
            } else {
                util.Msg.alert(app, "Error 발생.", null, null, '등록 실패 안내');
            }
        });
        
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
    var voDsList = app.lookup("dsList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    var vnBannerSeq = voInitValue.bannerSeq;
    
//    console.log("----상세----");
//    console.log(voInitValue.type);
//    console.log(vnBannerSeq);
    
    
    if(voInitValue.type == "CREATE"){
        
        voDsList.insertRow(0);
    
        app.lookup("dsList").setValue(0, "LC_SE_CD", "1")
        app.lookup("dsList").setValue(0, "PROGRM_USE_SE_CD", "2")
        
        util.Submit.send(app, "subOnload", function(pbSuccess) {
            if (pbSuccess) {
                util.Control.redraw(app, "grpData");
            }
        });
            
    } else if (voInitValue.type == "READ"){
        util.Control.setReadOnly(app, true, "grpData");
        util.Control.setVisible(app, false, ["btnSave"]);
        util.Control.setVisible(app, true, ["btnUpdate", "btnDelete"]);
        app.lookup("grpData").redraw();
        
        voDmDtlParam.setValue("INDEX_SN", vnBannerSeq);
        util.Submit.send(app, "subOnload", function(pbSuccess) {
            if (pbSuccess) {
                util.Submit.send(app, "subRead", function(pbSuccess) {
                    if (pbSuccess) {
                        
                        util.Control.redraw(app, "grpData");
                    }
                });
            }
        });
    }
    
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    // 유효성 검사
    var vcEftvnsCol = [
        "ipb1"
        , "txa1"
        , "ipb2"
        , "dti1"        
        , "dti2"
    ];
    
    for(var i in vcEftvnsCol) {
        var vcEftvnsVal = util.Control.getValue(app, vcEftvnsCol[i]);
        
        if(vcEftvnsVal == undefined || vcEftvnsVal == null || vcEftvnsVal == "") {
            var noInputId = app.lookup(vcEftvnsCol[i]);
            util.Msg.alert(app, "[" + noInputId["fieldLabel"] + "] 을 입력하지 않았습니다.", null, function(){
               // noInputId.focus();
            }, "항목 미입력");
            return;
        } else {
//            console.log(vcEftvnsCol[i] + " = " + vcEftvnsVal);
        }
    }
    
    var multiFileUpload = app.lookup("cmnMultifileUpload1");
    
    //저장버튼 분기 처리 (등록 or 수정)
    var voInitValue = app.getHostProperty("initValue");    

    if(voInitValue.type == "CREATE"){
        multiFileUpload.send(doSave);    
    } else {
        multiFileUpload.send(doUpdate);
    }
    
    
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    app.close({type : "btnClose"});
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    var voInitValue = app.getHostProperty("initValue");
    var voDmDtlParam = app.lookup("dmDtlParam");
    var vnBannerSeq = voInitValue.bannerSeq;
    
    voDmDtlParam.setValue("INDEX_SN", vnBannerSeq);
    
//    console.log("----삭제----");
//    console.log(vnBannerSeq);

    util.Msg.confirm(app, "배너를 삭제 하시겠습니까?", null, function(){
    
        util.Submit.send(app, "subDelete", function(pbSuccess){
            if(pbSuccess){
                app.close({type : "Success"});
            } else {
                alert("실패");
            }
        });
        
    });
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    var btnUpdate = e.control;
    
    util.Control.setReadOnly(app, false, "grpData");
    util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]);
    util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
    app.lookup("grpData").redraw();
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    util.Control.setReadOnly(app, true, "grpData");
    util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
    util.Control.setVisible(app, true, ["btnUpdate", "btnDelete"]);
    app.lookup("dsList").revert();
    
}
