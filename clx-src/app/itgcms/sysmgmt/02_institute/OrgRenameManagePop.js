/************************************************
 * @파일명 : OrgRenameManagePop.js
 * @프로그램명 :  
 * @작성자 : Taesoo Song
 * @작성일자: 2023. 4. 27. 오후 2:29:52
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/


//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
/*
 * "승인" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    var dmParam = app.lookup("dmParam");
    dmParam.setValue("INST_NO", app.lookup("dmSearch").getValue("INST_NO"));
    
    util.Submit.send(app, "subApprove", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "승인 처리되었습니다.", null, function(){
                 app.close();
             });
        }
    });
    
}

/*
 * "반려" 버튼(btnClose2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnClose2Click(e){
    var btnClose2 = e.control;
    var dmDetail = app.lookup("dmDetail");
    
//    var instNo = voInitValue["INST_NO"];
//    var instNm = voInitValue["INST_NM"];
//    var frstRgtrNm = voInitValue["FRST_RGTR_NM"];
    var initValue = { "INST_NO" : app.lookup("dmSearch").getValue("INST_NO")
                        , "INST_NM" : dmDetail.getValue("INST_NM")
                        , "FRST_RGTR_NM" : "" };
                        
    util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/ApproveGiveBackReason", "기관 승인 반려 사유 입력" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */
        app.close();
                
    }, initValue);
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
    var initValue = app.getHostProperty("initValue");
    
    var dmSearch = app.lookup("dmSearch");
    
    dmSearch.setValue("INST_NO", initValue.INST_NO);
    dmSearch.setValue("APLY_DT", initValue.APLY_DT);
    // alert(dmSearch.getValue("INST_NO"));
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            doList();
        }
    });
}

function doList() {
    
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            // doList();
            var dmDetail = app.lookup("dmDetail");
            var dsList = app.lookup("dsList");
            dsList.setRowStateAll(cpr.data.tabledata.RowState.UNCHANGED);
            var cmnsinglefileupload1 = app.lookup("cmnsinglefileuploadweb1");
            var cmnsinglefileupload2 = app.lookup("cmnsinglefileuploadweb1");
            
            
            cmnsinglefileupload1.setBindContext(new cpr.bind.DataRowContext(dsList, 0));
            cmnsinglefileupload2.setBindContext(new cpr.bind.DataRowContext(dsList, 1));
            
            setImageInfo();
            var grp2 = app.lookup("grp2");
            if ("3" == dmDetail.getValue("APRV_STTS_SE_CD")) {
                util.Control.setVisible(app, false, ["btnSave", "btnClose2"]); // 저장, 취소
                util.Control.setVisible(app, true, ["opt6", "ipb9"]); // 반려사유 노출
                grp2.getLayout().setRowVisible(15, true);
                  
            } else {
                util.Control.setVisible(app, true, ["btnSave", "btnClose2"]); // 저장, 취소
                util.Control.setVisible(app, false, ["opt6", "ipb9"]); // 반려사유 노출
                grp2.getLayout().setRowVisible(15, false);
            }
            app.lookup("grp2").redraw();
            app.lookup("grp1").redraw();
        }
    });
}

function setImageInfo() {
    
    app.lookup("cmnsinglefileuploadweb1").removeAllFiles();
    app.lookup("cmnsinglefileuploadweb2").removeAllFiles();
    
    app.lookup("cmnsinglefileuploadweb1").getFiles();
    app.lookup("cmnsinglefileuploadweb2").getFiles();
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    app.close();
}

/*
 * 사용자 정의 컨트롤에서 file-change 이벤트 발생 시 호출.
 * 파일 인풋에서 file-change 이벤트 발생 시 호출.
 */
function onCmnsinglefileuploadweb1FileChange2(e){
    var cmnsinglefileupload = e.control;
    var cmniageviewer = app.lookup("cmnimageviewer1");
    
    var vaNewFile = cmnsinglefileupload.getFileList();
    
    cmniageviewer.removeAllViewImage();
    cmniageviewer.addViewImage(vaNewFile);
}

/*
 * 사용자 정의 컨트롤에서 file-change 이벤트 발생 시 호출.
 * 파일 인풋에서 file-change 이벤트 발생 시 호출.
 */
function onCmnsinglefileuploadweb2FileChange2(e){
    var cmnsinglefileupload = e.control;
    var cmniageviewer = app.lookup("cmnimageviewer2");
    
    var vaNewFile = cmnsinglefileupload.getFileList();
    
    cmniageviewer.removeAllViewImage();
    cmniageviewer.addViewImage(vaNewFile);    
}
