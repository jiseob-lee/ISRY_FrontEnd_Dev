/************************************************
 * @파일명 : clienaMnlaDtl.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 4. 13. 오후 5:36:25
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : You Minsang
 * - 수정 : 2022. 6. 2. Cha.Yoon.Hee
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
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
//------------------------------------------------------------------ cell-clik
    var voIntiValue = app.getHostProperty("initValue");
    
    // 첨부파일 목록을 제거합니다.
    app.lookup("cmnAtcmflId").removeAllFiles();
    
    util.Submit.send(app, "subOnload", function(pbSuccess){
        if(pbSuccess){
            var dsBoardList = app.lookup("dsBoardList");        
                    
            if(voIntiValue["type"] == "READ"){
                if(voIntiValue["index"]){
                    var index = voIntiValue["index"];
                    util.DataMap.setValue(app, "dmDetail", "INDEX", index);
                    util.Submit.send(app, "subDetail", function(pbSuccess){
                        if(pbSuccess){
                            //첨부 파일 조회
                            app.lookup("cmnAtcmflId").getFiles();
                            
                            dsBoardList.setRowState(0, cpr.data.tabledata.RowState.UNCHANGED);//상태값변경x                            
                            util.Control.setVisible(app, false, ["btnSave"]);
                            app.lookup("grpBoardDtl").redraw();                                 
                        }
                    });
                }        
            } else if (voIntiValue["type"] == "CREATE"){
                console.log("CREATE2");
                
                util.Control.setVisible(app, false, ["btnDelete", "btnRevise"]);
                util.Control.setVisible(app, true, ["btnSave", "btnList"]);
                util.Control.setReadOnly(app, false, ["cmbMnlaGroupNm","cmbCyberDscsnMnlaSclasSeCd", "grpBoardDtl"]);
                dsBoardList.addRow();
                
                var vcGrpCont = app.lookup("grpCont");
                // html스니펫, 에디터 전환 
                vcGrpCont.getLayout().setRowVisible(0, false);
                vcGrpCont.getLayout().setRowVisible(1, true);
            }
        }
    }); 
}

/**
 * 게시글 상세 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function boardDtlCrud(psType) {
    
    var vcGrpBoradDtl = app.lookup("grpBoardDtl");
    var vcGrpCont = app.lookup("grpCont");
    var vcEditer = app.lookup("cmnHtmlEditor");
    
    if (psType == "READ") {    
        util.Control.setReadOnly(app, true, "grpBoardDtl");        
//        // editor 숨김처리 및 html 스니펫 출력
        vcGrpCont.getLayout().setRowVisible(0, true);
        vcGrpCont.getLayout().setRowVisible(1, false);       
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, true, ["btnDelete", "btnRevise"]);
              
    } else {
        
        util.Control.setReadOnly(app, false, "grpBoardDtl");
        
        // html스니펫, 에디터 전환 
        vcGrpCont.getLayout().setRowVisible(0, false);
        vcGrpCont.getLayout().setRowVisible(1, true);
        
        if (psType == "UPDATE") {
            
            util.Control.setVisible(app, "false", ["btnDelete","btnRevise"]);
            var vcEditer = app.lookup("cmnHtmlEditor");
            var mnlaCn = util.DataSet.getValue(app, "dsBoardList", 0, "MNLA_CN");
            
            cpr.core.DeferredUpdateManager.INSTANCE.asyncExec(function() {
                vcEditer.setValue(mnlaCn);
            });
            
        } 

        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, false, ["btnDelete", "btnRevise"]);
    
    }
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(psStatus) {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            
            if(psStatus=="delete"){
                
                app.close();
            }else{
                console.log("zZZ:");
                //신규저장시 디테일로 brdseq값 전달            
                var vnBbsENo = app.lookup("subSave").getMetadata("MNLA_NO");
                
                if(ValueUtil.isNull(vnBbsENo)){
                    vnBbsENo = util.DataSet.getValue(app, "dsBoardList", 0, "MNLA_NO");
                }
                
                console.log("NO:"+vnBbsENo);
                util.DataMap.setValue(app, "dmDetail", "INDEX", vnBbsENo);
                util.Submit.send(app, "subDetail", function(pbSuccess){
                    if(pbSuccess){
                        app.lookup("grpBoardDtl").redraw();
                        boardDtlCrud("READ");                
                    }
                });
            }
        }
    });
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){

    // 입력 프리폼 유효성 체크
    if (!util.validate(app, "grpBoardDtl")) return false;

    var vcHtmlEdit = app.lookup("cmnHtmlEditor");//에디터
    var vcfld = app.lookup("cmnAtcmflId");//첨부파일
    var vsContent = vcHtmlEdit.getValue();//에디터 값
    var vsBeforeCn = util.DataSet.getValue(app, "dsBoardList", 0, "MNLA_CN");
    
    var vbIsModified = false;
    
    if(util.FreeForm.isModified(app, "grpBoardDtl")){
        vbIsModified = true;
    } else if(vcfld.isFileModified()){
        vbIsModified = true;
    } else if(vsContent != vsBeforeCn){
        vbIsModified = true;
    }
    
    if(vbIsModified){ // 변경사항이 있을때 저장 작업    
        console.log("0:"+vbIsModified);
        util.DataSet.setValue(app, "dsBoardList", 0, "MNLA_CN", vsContent);
        
        vcfld.send(doSave);
        
    } else { // 변경사항이 없을때 알림    
        console.log("1:"+vbIsModified);
        util.Msg.alert(app, "INF-M006");
    }
    
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e){
    var btnRevise = e.control;
    
    boardDtlCrud("UPDATE");
    
}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e){
    var btnList = e.control;
    app.close();
    
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    var vbIsModigied = false;
    var beforeVal = app.lookup("dsBoardList").getValue(0, "MNLA_CN");
    var afterVal = app.lookup("cmnHtmlEditor").getValue();
    var vbDsModi = app.lookup("dsBoardList").isModified();
    var vcFile = app.lookup("cmnAtcmflId");
    
    if(beforeVal != afterVal){
        vbIsModigied = true;
    } else if(vbDsModi){
        vbIsModigied = true;
    } else if(vcFile.isFileModified()){
        vbIsModigied = true;
    }
    
    if(vbIsModigied){
        var filed = app.lookup("grpBoardDtl").fieldLabel;
        util.Msg.confirm(app, "CRM-M003", filed, function(){
            app.lookup("dsBoardList").revert();
            
            vcFile.getFiles();
            boardDtlCrud("READ");
        });
    } else {
        boardDtlCrud("READ");
    }
     
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    
    util.Msg.confirm(app, "CRM-M002", null, function() {       
        util.DataSet.deleteRow(app, "dsBoardList", 0);
        
        // 저장
        doSave("delete");
    });
}



