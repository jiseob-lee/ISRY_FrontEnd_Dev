/************************************************
 * @파일명 : youthLifeRecode1Detail.js
 * @프로그램명 :  
 * @작성자 : lee.taeho
 * @작성일자: 2022. 7. 14. 오후 3:37:32
 * @수정로그 : 
 * [일자, 수정자] 내용
 - 수정 : 2022. 7. 14. lee.taeho
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var oIndvDscsnReqstdNo  = null;   // 사례관리번호
var oCaseMngOdrno       = null;   // 사례관리차수
var modYn               = true;  //
//=================================================================================
// [Function]
//================================================================================= 

/*
 * "저장" 버튼(btn19)에서 value-change 이벤트 발생 시 호출.
 * Button의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 * 청소년정보 저장
 */
function doYngbsInfoSave(state){
    var rdbConsulTrprYn2 = app.lookup("rdbConsulTrprYn2").value;
    if(ValueUtil.isNull(rdbConsulTrprYn2)){
        util.Msg.alert(app, "컨설팅 대상자 여부는 필수입니다.");
        return;
    }
    if(rdbConsulTrprYn2 == "Y"){
        if(ValueUtil.isNull(app.lookup("dtiConsulYear2").value)){
            util.Msg.alert(app, "컨설팅 연도는 필수입니다.");
            return;
        }
    }
    // 저장 서브미션 호출
    util.Submit.send(app, "subYngbsInfoSave", function(pbSuccess){
        if(pbSuccess){
            util.Msg.notify(app, "INF-M000", "저장되었습니다.");
            
            doList("save");
        }
    });
    console.log("state = " + state);
    if(state == "main"){
        onBtn3Click();
    }
}
exports.doYngbsInfoSave = doYngbsInfoSave;

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */ 
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        
        if (pbSuccess) {
            
            app.lookup("dmPicPhoto").setValue("ATFINO",app.lookup("dmYngbsInfo").getValue("ATFINO"));
            console.log("ATFINO : " + app.lookup("dmPicPhoto").getValue("ATFINO"));
            
            app.lookup("grd9").selectRows(0); // 첫번째 행 선택되어지게
            
            console.log("length 시작 111:::::" + app.lookup("dmPicPhoto").getValue("ATFINO") );
            console.log("length 시작 222:::::" + app.lookup("dmYngbsInfo").getValue("ATFINO") );
            
////////////////////////////////////////////////////////////////////////////////////////////////
//            // 사진파일명 서브미션 호출
//            util.Submit.send(app, "subPicPhoto", function(pbSuccess) {
//                if (pbSuccess) {
//                    
//                    
//                }
//                
//            }
//            doPicPhoto(app.lookup("dmPicPhoto").getValue("ATFINO")); // 파일명비교 일단 주석으로 막음        

////////////////////////////////////////////////////////////////////////////////////////////////            
            
            
            
            
            // 파일 조회 후 이미지 로드
            var vcFileUpload = app.lookup("cmnsinglefileupload2");
            vcFileUpload.getFiles(function() {
                var vaFiles = vcFileUpload.getFileList();
                console.log("vaFiles = ", vaFiles);
                if(vaFiles.length == 0) return;
                var voFile = vaFiles[0];
                console.log("voFile.constructor.name = ", voFile.constructor.name);
                //if (voFile.constructor.name == "UploadedFile") { // 업로드 파일인 경우
                    if (voFile.type.toUpperCase() == "JPG" || voFile.type.toUpperCase() == "JPEG" || voFile.type.toUpperCase() == "PNG") {
                        
                        // 업로드 파일인 경우            
//                        var filePath = voFile.getProperty("filePath");
                        var voRowData = vcFileUpload.getAllFileDataInfo()[0];
                        var filePath = util.File.makePreviewURLWeb(app, voRowData["REAL_FILE_NM"], voRowData["ATFINO"], voRowData["MNG_SN"], voRowData["STRG_FILE_NM"], "imagePreview");
                        var vcChildImg = app.lookup("img1");
                        
                        vcChildImg.src = filePath;
                        //vcChildImg.src = "http://10.33.2.59:8880/ISRY_BackEnd/uploadfiles/ETC/MAIN/2022/2022-11-01_062c3729-394a-4b44-96f1-6869ec814c78.png";
                    }
                //}
                
            });
            if(!ValueUtil.isNull(app.lookup("rdbConsulTrprYn2").value)){
                app.lookup("grp5").enabled = true;
                if(modYn){
                    app.lookup("btn3").visible = true;    
                }
                
                app.lookup("btnAddr2").visible = true;
                app.lookup("btnAddr3").visible = true;
                app.lookup("comFormTitle8").visible = false;
            }
            
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
                
            }     
            util.Control.redraw(app, 'grpCnstnTrgt'); 
            util.Control.redraw(app, 'grpPicPhoto');    
            util.Control.redraw(app, 'grpYngbsMatter');
            util.Control.redraw(app, 'grpAtncSittn');   
            util.Control.redraw(app, 'grpArprCareer');                  
        }
    });
    
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function setDtlCrud(psType) {

    if (psType == "READ") {
        
        util.Control.setReadOnly(app, true, ["grp29", "btn19"]);      
        
    } else {
        
        if (psType == "CREATE") {
            app.lookup("dmParam").clear();
            util.Control.setVisible(app, true, ["btn19"]);
        }
                        
    }
    
    util.Control.redraw(app, "grpCnstnTrgt"); // 컨설팅 대상자
}


//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * "등록" 버튼(btnAddr2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 출결상황 등록버튼
 */
function onBtnAddr2Click(e){
    
    console.log("args 출결상황 등록:::::: " + oIndvDscsnReqstdNo + "::::::" + oCaseMngOdrno );

    var btnAddr2 = e.control;
    var arr = [];

    var BGNG_YMD = [];
    var END_YMD = [];
    var dsPicPhoto = app.lookup("dsPicPhoto");
    for(var i=0; i<dsPicPhoto.getRowCount() ; i++){
        var aa = dsPicPhoto.getRowData(i);
        if(!!aa.BGNG_YMD) BGNG_YMD.push(aa.BGNG_YMD);
        if(!!aa.END_YMD) END_YMD.push(aa.END_YMD);
    }
    var initValue = {
         type         : "CREATE"
       , caseMngNo    : oIndvDscsnReqstdNo
       , caseMngOrdno : oCaseMngOdrno
       , selectData   : arr
       , bgngYmd : Math.min.apply(Math, BGNG_YMD)
       , endYmd : Math.max.apply(Math, END_YMD)
    }

    util.Dialog.open(app, "app/drmgs/yngbgs/youthLifeRecodeAttendstsPopup", "출결상황 등록", 800, 700,  function( /*cpr.events.CUIEvent*/ e) {

         /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        var dialog = e.control;

        var returnValue = dialog.returnValue;

        if(returnValue != null){
            //팝업 반환값에 대한 콜백처리
            if(returnValue.complete == "Y"){
                doList("save");
            }
        }

    }, initValue);
    
}

/*
 * "수정" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 출결상황_수정버튼
 */
function onBtn9Click(e){

    var objGrd    = app.lookup("grd2");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);
    var initValue = {
         type         : "MODIFY"
       , caseMngNo    : oIndvDscsnReqstdNo
       , caseMngOrdno : oCaseMngOdrno
       , selectData   : arr
    }
    console.log("출결상황_수정버튼:::::: " + initValue + "::::::" );
    
    util.Dialog.open(app, "app/drmgs/yngbgs/youthLifeRecodeAttendstsPopup", "출결상황 수정", 800, 700, function(e){
    
    /*
     * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
     * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
     */
    var dialog = e.control;

    var returnValue = dialog.returnValue;

    if(returnValue != null){
        //팝업 반환값에 대한 콜백처리
        if(returnValue.complete == "Y"){
            doList("save");
        }
    }
        
    }, initValue);       
   
}

/*
 * "등록" 버튼(btnAddr3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 수상경력 등록버튼
 */
function onBtnAddr3Click(e){
    
    console.log("args 등록버튼 :::::: " + oIndvDscsnReqstdNo + "::::::" + oCaseMngOdrno);
    
    var btnAddr3 = e.control;
    var arr = [];
    var initValue = {
         type         : "CREATE"
       , caseMngNo    : oIndvDscsnReqstdNo
       , caseMngOrdno : oCaseMngOdrno
       , selectData   : arr
    }

    util.Dialog.open(app, "app/drmgs/yngbgs/youthLifeRecodeAwardsPopup", "수상경력 등록", 800, 700,  function( /*cpr.events.CUIEvent*/ e) {

         /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        var dialog = e.control;

        var returnValue = dialog.returnValue;

        if(returnValue != null){
            //팝업 반환값에 대한 콜백처리
            if(returnValue.complete == "Y"){
                doList("save");
            }
        }

    }, initValue);
    
}

/*
 * "수정" 버튼(btn12)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 수상경력 수정버튼
 */
function onBtn12Click(e){
    
//    var initValue = app.lookup('dsArprCareer').getRowData(app.lookup('grd3').getSelectedRowIndex())
    var objGrd    = app.lookup("grd3");
    var arr = [];
    var vnRowData = objGrd.getSelectedRow().getRowData();
    arr.push(vnRowData);
    var initValue = {
         type         : "MODIFY"
       , caseMngNo    : oIndvDscsnReqstdNo
       , caseMngOrdno : oCaseMngOdrno
       , selectData   : arr
    }
    
    util.Dialog.open(app, "app/drmgs/yngbgs/youthLifeRecodeAwardsPopup", "수상경력 수정", 800, 700, function(e){
    
    /*
     * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
     * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
     */
    var dialog = e.control;

    var returnValue = dialog.returnValue;

    if(returnValue != null){
        //팝업 반환값에 대한 콜백처리
        if(returnValue.complete == "Y"){
            doList("save");
        }
    }
        
    }, initValue);             
}

/*
 * 부모화면에서 pram 가져온다.
 */
function doLoadStart(args1){
    
    oIndvDscsnReqstdNo  = args1.INDV_DSCSN_REQSTD_NO;  //사례관리번호
    oCaseMngOdrno       = args1.CASE_MNG_ODRNO;        //사례관리차수    
       
    console.log("args1 :::::: " + oIndvDscsnReqstdNo + "::::::" + oCaseMngOdrno );
   
    app.lookup("dmSearch").setValue("INDV_DSCSN_REQSTD_NO", oIndvDscsnReqstdNo);
    app.lookup("dmSearch").setValue("CASE_MNG_ODRNO", oCaseMngOdrno);
    
    app.lookup("dmYngbsInfo").setValue("CASE_MNG_NO", oIndvDscsnReqstdNo);
    app.lookup("dmYngbsInfo").setValue("CASE_MNG_ODRNO", oCaseMngOdrno);
        
    doList();    
}
exports.doLoadStart = doLoadStart;

/*
 * "삭제" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 출결 상황 그리드 삭제버튼
 */
function onBtn4Click(e){
    
    console.log("args 삭제버튼 :::::: " + oIndvDscsnReqstdNo + "::::::" + oCaseMngOdrno );
    
    var btn4 = e.control;
    
    // 1. 삭제조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmAtncSittn");

    // 2. 삭제대상 ROW DATA 셋팅
    var objGrd    = app.lookup("grd2");
    var vnRowData = objGrd.getSelectedRow().getRowData();

    var voDsMap = app.lookup("dmAtncSittn");
    
    console.log("voDsMap :::::: " + voDsMap);
    
    if(vnRowData != null) {

        util.Msg.confirm(app, "CRM-M016", "출결 상황", function() {
            
            console.log("args INDV_DSCSN_REQSTD_NO :::::: " + vnRowData.INDV_DSCSN_REQSTD_NO );
            console.log("args CASE_MNG_ODRNO :::::: " + vnRowData.CASE_MNG_ODRNO );
            console.log("args INDEX_SN :::::: " + vnRowData.INDEX_SN );
            
//            voDsMap.setValue("TYPE"          , "DELETE");
            voDsMap.setValue("CASE_MNG_NO"   , vnRowData.INDV_DSCSN_REQSTD_NO);
            voDsMap.setValue("CASE_MNG_ODRNO", vnRowData.CASE_MNG_ODRNO);
            voDsMap.setValue("INDEX_SN"      , vnRowData.INDEX_SN);

            util.Submit.send(app, "subDeleteAtncSittn", function(pbSuccess) {
                if(pbSuccess) {

                    doList("save");
                }
            });
        });
    }
}

/*
 * "등록" 버튼(btnAddr4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 담당자 및 사진 등록버튼
 */
function onBtnAddr4Click(e){
    
    console.log("담당자 및 사진 등록버튼 :::::: " + oIndvDscsnReqstdNo + "::::::" + oCaseMngOdrno);
    
    var btnAddr4 = e.control;    
    var arr = [];
    var initValue = {
         type         : "CREATE"
       , caseMngNo    : oIndvDscsnReqstdNo
       , caseMngOrdno : oCaseMngOdrno
       , selectData   : arr
    }
    
    var voDsMap = app.lookup("dmEnfsn");
    
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자 단일 검색 팝업", 940, 760,  function( /*cpr.events.CUIEvent*/ e) {
 
         /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        if(returnValue != null){
            voDsMap.setValue("CASE_MNG_NO"   , oIndvDscsnReqstdNo);
            voDsMap.setValue("CASE_MNG_ODRNO", oCaseMngOdrno);
            voDsMap.setValue("MEMBER_NO"         , returnValue.getDatas().MEMBER_NO);
            
            util.Submit.send(app, "subEnfsnSave", function(pbSuccess) {
                if(pbSuccess) {
                    doList("save");
                }
            });
            
//            //팝업 반환값에 대한 콜백처리
//            if(returnValue.complete == "Y"){
//                doList("save");
//            }
        }

    }, initValue);
}

/*
 * "삭제" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 수상경력 삭제버튼
 */
function onBtn7Click2(e){
    
    console.log("args 수상경력 삭제버튼 :::::: " + oIndvDscsnReqstdNo + "::::::" + oCaseMngOdrno );
    
    var btn7 = e.control;
    
     // 2. 삭제대상 ROW DATA 셋팅
    var objGrd    = app.lookup("grd3");
    var vnRowData = objGrd.getSelectedRow().getRowData();

    var voDsMap = app.lookup("dmArprCareer");
    
    if(vnRowData != null) {

        util.Msg.confirm(app, "CRM-M016", "수상 경력", function() {
            
            console.log("args INDV_DSCSN_REQSTD_NO :::::: " + vnRowData.INDV_DSCSN_REQSTD_NO );
            console.log("args CASE_MNG_ODRNO :::::: " + vnRowData.CASE_MNG_ODRNO );
            console.log("args INDEX_SN :::::: " + vnRowData.INDEX_SN );
            
            voDsMap.setValue("CASE_MNG_NO"   , vnRowData.INDV_DSCSN_REQSTD_NO);
            voDsMap.setValue("CASE_MNG_ODRNO", vnRowData.CASE_MNG_ODRNO);
            voDsMap.setValue("INDEX_SN"      , vnRowData.INDEX_SN);

            util.Submit.send(app, "subDeleteArprCareer", function(pbSuccess) {
                if(pbSuccess) {

                    doList("save");
                }
            });
        });
    }
    
}

/*
 * 사용자 정의 컨트롤에서 before-file-change 이벤트 발생 시 호출.
 * 파일 인풋에서 before-file-change 이벤트 발생 시 호출.
 */
function onCmnsinglefileupload2BeforeFileChange(e){
    var cmnsinglefileupload2 = e.control;
    
    var vaFileNewNm = e.newValue.split(".");
    var vsFileExtn = vaFileNewNm[vaFileNewNm.length - 1];
    
    // 이미지 파일 확장자 유효성 체크
    if (!ValueUtil.isNull(vsFileExtn)) {
        var vsUcFileExtn = vsFileExtn.toUpperCase();
        if (vsUcFileExtn != "JPG" && vsUcFileExtn != "PNG" && vsUcFileExtn != "JPEG") {
            util.Msg.alert(app, "이미지 파일만 등록 가능합니다.");
            e.preventDefault();
        }
    }
    
}

/*
 * 사용자 정의 컨트롤에서 file-change 이벤트 발생 시 호출.
 * 파일 인풋에서 file-change 이벤트 발생 시 호출.
 */
function onCmnsinglefileupload1FileChange(e){
    var cmnsinglefileupload1 = e.control;
   
    // 신규로 파일을 등록할 경우 이미지 미리보기
    var vaNewFile = cmnsinglefileupload1.getFileList();
    
    if(vaNewFile.length == 0) return false;
    
    if (vaNewFile[0].type.split("/")[0] == "image") {
        var imgFile = vaNewFile[0];
        var vcChildImg = app.lookup("img1");       
                
        var reader = new FileReader();
        reader.onload = function(e) {
            vcChildImg.src = e.target.result;
        }
        reader.readAsDataURL(imgFile);
    }  
}

/*
 * 사용자 정의 컨트롤에서 file-clear 이벤트 발생 시 호출.
 * 파일 인풋에서 clear 이벤트 발생 시 호출.
 */
function onCmnsinglefileupload2FileClear(e){
    var cmnsinglefileupload2 = e.control;
    
    app.lookup("img1").src = "";
}

/*
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 담당자 및 사진 저장버튼
 */
function onBtn3Click(e){
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grpPicPhoto")) return false;
    
    var dsPicPhoto = app.lookup("dsPicPhoto");
    for(var i = 0; i < dsPicPhoto.getRowCount(); i++){
        if(dsPicPhoto.getRowState(i) != 8){ // 삭제가 아님
            if(ValueUtil.isNull(dsPicPhoto.getValue(i, "BGNG_YMD"))){
                util.Msg.alert(app, "담당자 목록의 시작 일자는 필수 입니다.");
                return;
            }    
        }
    }
    var objGrd    = app.lookup("grd9");
    var vnRowData = objGrd.getSelectedRow().getRowData();
    var voDsMap = app.lookup("dmPicPhoto");
    
    voDsMap.setValue("CASE_MNG_NO"   , vnRowData.CASE_MNG_NO);
    voDsMap.setValue("CASE_MNG_ODRNO", vnRowData.CASE_MNG_ODRNO);
    voDsMap.setValue("INDEX_SN"      , vnRowData.INDEX_SN);    
    voDsMap.setValue("BGNG_YMD"      , vnRowData.BGNG_YMD);
    voDsMap.setValue("END_YMD"       , vnRowData.END_YMD);

    var objMultifileupload = app.lookup("cmnsinglefileupload2"); // 첨부파일
    objMultifileupload.send(function(){

        // 저장 서브미션 호출
        util.Submit.send(app, "subPicPhotoSave", function(pbSuccess){
            if(pbSuccess){
                util.Msg.notify(app, "INF-M000", "저장되었습니다.");
                doList("save");
            }
        });
    });    
}


function doPicPhoto(ATFINO) {
    app.lookup("dmPicPhoto").setValue("ATFINO", ATFINO);      
    
    util.Submit.send(app, "subPicPhoto", function(pbSuccess){
        if(pbSuccess){
             console.log("현재사진명 :::::" +  app.lookup("dmPicPhoto").getValue("REAL_FILE_NM_NEW"));
             console.log("이전사진명 :::::" +  app.lookup("dmPicPhoto").getValue("REAL_FILE_NM_BF"));             
        }
    });
    
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGridInsert(e){
    var objGrd = app.lookup("grd9");
    var objDs  = objGrd.dataSet;

    var rowIdx = objGrd.getSelectedRow().getIndex();

    objDs.setValue(rowIdx, "CASE_MNG_NO"    , oIndvDscsnReqstdNo);
    objDs.setValue(rowIdx, "CASE_MNG_ODRNO" , oCaseMngOdrno);    
}

function setReadonly(){
    util.Control.setReadOnly(app, true, ["grp29", "grp5", "tab1"]);
    util.Control.setVisible(app, false, ["btn19", "btn3"]);
    modYn = false;
}
exports.setReadonly = setReadonly;

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput1Search(e){
    var initValue = { "LINK_UNT_TASKWK_SE_CD" : "U03" , "changeOnly" : true} ;

        //종사자(담당자)검색
        util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자검색", 1200, 670, function(e) {

            var dialog = e.control;
            var picIdx = app.lookup("grd9").getSelectedRowIndex();
            var voReturnVal = dialog.returnValue;

            if(!ValueUtil.isNull(voReturnVal)){
                var dsPicPhoto = app.lookup("dsPicPhoto");

                for(var i = 0; i < dsPicPhoto.getRowCount(); i++) {
                    var casePicNo = dsPicPhoto.getValue(i, "ENFSN_NO");
                    if(casePicNo == voReturnVal.getValue("MEMBER_NO")) {
                        util.Msg.alert(app, "해당 담당자가 존재합니다.\n다시 선택해주십시요.");
                        return;
                    }
                }

                //리턴값 설정
                dsPicPhoto.setValue(picIdx, "ENFSN_NM"  , voReturnVal.getValue("FLNM"));      //종사자명(FLNM_ENCPT)
                dsPicPhoto.setValue(picIdx, "ENFSN_NO"  , voReturnVal.getValue("MEMBER_NO")); //종사자번호(MEMBER_NO)
                dsPicPhoto.setValue(picIdx, "INST_NM"   , voReturnVal.getValue("INST_NM"));   //기관명(INST_NM)
                dsPicPhoto.setValue(picIdx, "INST_NO"   , voReturnVal.getValue("INST_NO"));   //기관번호(INST_NO)

                util.Control.redraw(app, "grpPicPhoto");

            }
        }, initValue);
}
