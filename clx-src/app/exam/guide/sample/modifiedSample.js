/************************************************
 * @파일명 : validationSample.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 5. 16. 오후 1:14:04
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
 * "기본 그리드 취소" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e) {
    var btn2 = e.control;
    
    var vcGrdList = app.lookup("grdList");
    
    // 공통모듈 사용시 (취소동작은 필요시 작성)
    if (util.Grid.isModified(app, "grdList", "CRM", function() {
            // 확인 동작
            vcGrdList.dataSet.revert();
            
            // 데이터를 복원하고 취소, 목록 등 기능처리
        }, function() {
            // 취소 동작
        })) return false;
    
    //    // 기본기능 사용시 (취소동작은 필요시 작성)  
    //    if(vcGrdList.dataSet.isModified()){
    //        util.Msg.confirm(app, "CRM-M003", vcGrdList.fieldLabel, function(){
    //            // 확인 동작
    //            vcGrdList.dataSet.revert();
    //        }, function(){
    //            // 취소 동작
    //        });
    //    } return false;
}

/*
 * "자동 그리드 취소" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e) {
    var btn3 = e.control;
    
    var vcGrdList2 = app.lookup("grdList2");
    
    //    // 공통모듈 사용시 (취소동작은 필요시 작성)
    //    if(util.Grid.isModified(app, "grdList2", "CRM", function(){
    //        // 확인 동작
    //        vcGrdList2.dataSet.revert();
    //        
    //        // 데이터가 변경된 후 그리드를 redraw 합니다.
    //        cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function(){
    //            vcGrdList2.redraw();
    //        });
    //                
    //    }, function(){
    //        // 취소 동작
    //    })) return false;
    
    // 기본기능 사용시 (취소동작은 필요시 작성)  
    if (vcGrdList2.dataSet.isModified()) {
        util.Msg.confirm(app, "CRM-M003", vcGrdList2.fieldLabel, function() {
            // 확인 동작
            vcGrdList2.dataSet.revert();
            
            // 데이터가 변경된 후 그리드를 redraw 합니다.
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                vcGrdList2.redraw();
            });
        }, function() {
            // 취소 동작
        });
    }
    return false;
}

/*
 * "프리폼 취소" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e) {
    var btn4 = e.control;
    
    // 공통모듈 사용시 (취소동작은 필요시 작성)
    if (util.FreeForm.isModified(app, "grpFreeForm", "CRM", function() {
            // 확인 동작        
            util.FreeForm.revertAllData(app, "grpFreeForm");
        }, function() {
            // 취소 동작
        })) return false;
}

/*
 * "프리폼 취소" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click(e) {
    var btn5 = e.control;
    
    // 프리폼에 연결한 데이터셋 dsFreeForm2를 개발자가 의도하고 구현해야합니다.
    var voDsFreeForm2 = app.lookup("dsFreeForm2");
    
    if (voDsFreeForm2.isModified()) {
        util.Msg.confirm(app, "CRM-M003", app.lookup("grpFreeForm2").fieldLabel, function() {
            // 확인 동작
            voDsFreeForm2.revert();
        }, function() {
            // 취소 동작
        });
    }
    return false;
}

/*
 * "파일업로드 취소" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e) {
    var btn6 = e.control;
    var vcCmnMultifileUpload = app.lookup("cmnMultifileUpload1");
    
    if (vcCmnMultifileUpload.isFileModified()) {
        util.Msg.confirm(app, "CRM-M003", vcCmnMultifileUpload.fieldLabel, function() {
            // 확인동작(기존 파일 목록을 재조회 합니다.)
            vcCmnMultifileUpload.getFiles();
        }, function() {
            // 취소 동작
        });
    }
    return false;
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad2(e) {
    app.lookup("cmnMultifileUpload1").getFiles();
}

/*
 * "전체 변경사항 체크" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var btn1 = e.control;
    
    var vbIsModified = false;
    var vcCmnMultifileUpload = app.lookup("cmnMultifileUpload1");
    
    if (util.Grid.isModified(app, ["grdList", "grdList2"])) { // 고정크기, 자동크기 그리드 체크
        vbIsModified = true;
    } else if (util.FreeForm.isModified(app, "grpFreeForm")) { // 로우 컨텍스트 프리폼
        vbIsModified = true;
    } else if (app.lookup("dsFreeForm2").isModified()) { // 각 컬럼에 데이터 셋 바인딩 프리폼
        vbIsModified = true;
    } else if (vcCmnMultifileUpload.isFileModified()) { // 파일 업로드 
        vbIsModified = true;
    }
    
    if (vbIsModified) { // 체크한 전체중 변경사항이 있으면 전체 원복 동작 수행
        
        util.Msg.confirm(app, "CRM-M003", app.lookup("grpData").fieldLabel, function() {
            util.Grid.revertAllData(app, "grdList");
            util.Grid.revertAllData(app, "grdList2");
            util.FreeForm.revertAllData(app, "grpFreeForm");
            app.lookup("dsFreeForm2").revert();
            
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                app.lookup("grdList2").redraw();
            });
            
            // 데이터를 복원 한 후 취소, 목록 등 기능처리
        });        
    } else {
        // 변경사항 없을시 취소, 목록 등 기능처리
    }
    
    
}